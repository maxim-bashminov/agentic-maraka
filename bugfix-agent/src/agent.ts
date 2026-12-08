// Bug-fix agent: reads a bug report, finds the cause in a repo, patches it,
// runs the tests, and retries with the failures until they pass.
//
//   node src/agent.ts [--repo sample-repo] [--bug path/to/report.md]
//                     [--max-attempts 3] [--max-turns 25] [--effort high]
//
// The agent works on a copy of the repo under runs/<timestamp>/repo, so the
// original stays untouched and every run can be repeated.
import Anthropic from "@anthropic-ai/sdk";
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { parseArgs, promisify } from "node:util";
import { executeTool, runTests, ToolError, tools } from "./tools.ts";

type MessageParam = Anthropic.Beta.BetaMessageParam;
type ToolResult = Anthropic.Beta.BetaToolResultBlockParam;

const MODEL = "claude-opus-5-5";
// Claude Opus 5.5 list prices per million tokens (cache reads are 0.05x input here).
const PRICE = { input: 4, output: 20, cacheWrite: 5, cacheRead: 0.2 };

const { values: args } = parseArgs({
    options: {
        repo: { type: "string", default: "sample-repo" },
        bug: { type: "string" },
        "max-attempts": { type: "string", default: "3" },
        "max-turns": { type: "string", default: "25" },
        effort: { type: "string", default: "high" },
    },
});
const maxAttempts = Number(args["max-attempts"]);
const maxTurns = Number(args["max-turns"]);
const effort = args.effort as "low" | "medium" | "high" | "xhigh" | "max";

const SYSTEM = `You are a debugging agent working inside a TypeScript/Node repository.
You are given a bug report and the current output of the test suite. Your job is to find the root cause and fix it.

Work like a careful engineer:
1. Read the failing tests and the code they exercise. Follow the call chain until you find where the wrong value is actually produced; the file where the symptom shows up is often not the file with the bug.
2. Make the smallest change that fixes the root cause. Do not add workarounds at call sites, and do not change behaviour the passing tests rely on.
3. Run the tests with run_tests after editing. If they fail, read the new output and keep going.

Test files are read-only. The tests describe the intended behaviour, so if a test seems wrong, say so in your final message rather than working around it.

When the tests pass, finish with a short summary: the root cause (file and line), what you changed, and why that fixes the reported bug.`;

const usage = { input: 0, output: 0, cacheWrite: 0, cacheRead: 0, requests: 0 };
const toolLog: { attempt: number; turn: number; name: string; input: unknown; isError: boolean; ms: number }[] = [];

function costUSD(): number {
    return (
        (usage.input * PRICE.input +
      usage.output * PRICE.output +
      usage.cacheWrite * PRICE.cacheWrite +
      usage.cacheRead * PRICE.cacheRead) /
    1_000_000
    );
}

function short(value: unknown, n = 90): string {
    const s = JSON.stringify(value);
    return s.length > n ? s.slice(0, n) + "…" : s;
}

async function main() {
    const client = new Anthropic();
    const started = Date.now();

    const sourceRepo = path.resolve(args.repo!);
    const bugPath = path.resolve(args.bug ?? path.join(sourceRepo, "BUG_REPORT.md"));
    const bugReport = await fs.readFile(bugPath, "utf8");

    const runDir = path.resolve("runs", new Date().toISOString().replace(/[:.]/g, "-"));
    const repo = path.join(runDir, "repo");
    await fs.cp(sourceRepo, repo, { recursive: true, filter: (src) => !src.includes("node_modules") });
    console.log(`▶ working copy: ${path.relative(process.cwd(), repo)}`);

    const baseline = await runTests(repo);
    console.log(`▶ baseline tests: ${baseline.passed ? "passing" : `failing (${baseline.failing ?? "?"} failures)`}`);
    if (baseline.passed) {
        console.log("Nothing to fix: the test suite already passes. Add a failing test that reproduces the bug first.");
        return;
    }

    const messages: MessageParam[] = [
        {
            role: "user",
            content:
                `<bug_report>\n${bugReport}\n</bug_report>\n\n` +
        `<test_output command="npm test">\n${baseline.output}\n</test_output>\n\n` +
        "Find the root cause of this bug, fix it, and make the test suite pass.",
        },
    ];

    let fixed = false;
    let summary = "";
    let attempt = 0;
    let stopReason = "";

    attempts: for (attempt = 1; attempt <= maxAttempts; attempt++) {
        console.log(`\n━━ attempt ${attempt}/${maxAttempts} ━━`);

        for (let turn = 1; turn <= maxTurns; turn++) {
            const response = await client.beta.messages.create({
                model: MODEL,
                max_tokens: 16000,
                system: SYSTEM,
                tools,
                messages,
                output_config: { effort },
                cache_control: { type: "ephemeral" }, // cache the growing transcript between turns
                // On a safety refusal, the API re-runs the turn on a fallback model.
                betas: ["server-side-fallback-2026-07-01"],
                fallbacks: "default",
            });

            usage.requests++;
            usage.input += response.usage.input_tokens;
            usage.output += response.usage.output_tokens;
            usage.cacheWrite += response.usage.cache_creation_input_tokens ?? 0;
            usage.cacheRead += response.usage.cache_read_input_tokens ?? 0;
            if (response.model !== MODEL) {
                console.log(`  (served by fallback model ${response.model})`);
            }

            // Append the whole content unchanged: thinking blocks must be passed back as-is.
            messages.push({ role: "assistant", content: response.content });

            for (const block of response.content) {
                if (block.type === "text" && block.text.trim()) {
                    console.log(`  💬 ${block.text.trim().replace(/\n/g, "\n     ")}`);
                }
            }

            stopReason = response.stop_reason ?? "";
            if (stopReason === "refusal") {
                console.log(`  ✖ refused (${response.stop_details?.category ?? "no category"}); stopping.`);
                break attempts;
            }

            const toolUses = response.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use");

            if (toolUses.length === 0) {
                if (stopReason === "max_tokens") {
                    messages.push({ role: "user", content: "Your reply was cut off. Continue." });
                    continue;
                }
                summary = response.content
                    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
                    .map((b) => b.text)
                    .join("\n");
                break; // the model thinks it's done; the harness checks below
            }

            // A reply cut off at max_tokens can end in a half-written tool call: don't run it.
            const truncated = stopReason === "max_tokens";
            const results: ToolResult[] = [];
            for (const call of toolUses) {
                const t0 = Date.now();
                let content: string;
                let isError = false;
                if (truncated) {
                    content = "This tool call was cut off by the output limit and was not run. Issue it again.";
                    isError = true;
                } else {
                    try {
                        content = await executeTool(repo, call.name, call.input as Record<string, unknown>);
                    } catch (e) {
                        if (!(e instanceof ToolError)) {
                            throw e;
                        }
                        content = e.message;
                        isError = true;
                    }
                }
                const ms = Date.now() - t0;
                toolLog.push({ attempt, turn, name: call.name, input: call.input, isError, ms });
                const status = isError ? "✖" : call.name === "run_tests" ? (content.startsWith("PASSED") ? "✔" : "✖") : "·";
                console.log(`  ${status} ${call.name} ${short(call.input)}${isError ? `  → ${content}` : ""}`);
                results.push({ type: "tool_result", tool_use_id: call.id, content, is_error: isError });
            }
            // All results for one assistant turn go back in a single user message.
            messages.push({ role: "user", content: results });

            if (turn === maxTurns) {
                console.log(`  ⚠ hit ${maxTurns}-turn limit for this attempt`);
            }
        }

        // Never trust the model's "done": run the suite ourselves.
        const verify = await runTests(repo);
        if (verify.passed) {
            console.log(`\n✔ tests pass after attempt ${attempt}`);
            fixed = true;
            break;
        }
        console.log(`\n✖ tests still failing after attempt ${attempt} (${verify.failing ?? "?"} failures)`);
        if (attempt < maxAttempts) {
            messages.push({
                role: "user",
                content:
                    `I ran the test suite and it still fails:\n\n<test_output command="npm test">\n${verify.output}\n</test_output>\n\n` +
          "Look again at the root cause and fix it.",
            });
        }
    }

    // Report
    const { stdout: diff } = await promisify(execFile)(
        "diff",
        ["-ru", "--exclude=node_modules", sourceRepo, repo],
    ).catch((e: { stdout?: string }) => ({ stdout: e.stdout ?? "" })); // diff exits 1 when files differ
    const cleanDiff = diff.replaceAll(sourceRepo, "a").replaceAll(repo, "b");

    const report = {
        model: MODEL,
        effort,
        bugReport: path.relative(process.cwd(), bugPath),
        fixed,
        attemptsUsed: Math.min(attempt, maxAttempts),
        baselineFailures: baseline.failing,
        stopReason,
        seconds: Math.round((Date.now() - started) / 1000),
        requests: usage.requests,
        toolCalls: toolLog.length,
        toolErrors: toolLog.filter((t) => t.isError).length,
        tokens: usage,
        costUSD: Number(costUSD().toFixed(4)),
        summary,
        diff: cleanDiff,
        tools: toolLog,
    };
    await fs.writeFile(path.join(runDir, "report.json"), JSON.stringify(report, null, 2));
    await fs.writeFile(path.join(runDir, "patch.diff"), cleanDiff);
    await fs.writeFile(path.join(runDir, "transcript.json"), JSON.stringify(messages, null, 2));

    console.log(`\n${cleanDiff || "(no changes)"}`);
    console.log(
        `${fixed ? "FIXED" : "NOT FIXED"} · ${report.attemptsUsed} attempt(s) · ${report.toolCalls} tool calls · ` +
      `${report.requests} requests · ${report.seconds}s · $${report.costUSD} · report: ${path.relative(process.cwd(), runDir)}/report.json`,
    );
    process.exitCode = fixed ? 0 : 1;
}

main().catch((err) => {
    if (err instanceof Anthropic.CredentialsError || err instanceof Anthropic.AuthenticationError) {
        console.error("Authentication failed: run `ant auth login` or set ANTHROPIC_API_KEY.");
    } else if (err instanceof Anthropic.RateLimitError) {
        console.error("Rate limited by the API; try again shortly.");
    } else if (err instanceof Anthropic.APIError) {
        console.error(`API error ${err.status}: ${err.message}`);
    } else {
        console.error(err);
    }
    process.exitCode = 2;
});
