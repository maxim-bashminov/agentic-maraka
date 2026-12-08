// Tools the agent can call. Every path the model sends is untrusted: it is
// resolved against the repo root and rejected if it escapes it.
import type Anthropic from "@anthropic-ai/sdk";
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";

type Tool = Anthropic.Beta.BetaTool;

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build"]);
const MAX_RESULT_CHARS = 20_000;

export const tools: Tool[] = [
    {
        name: "list_files",
        description:
            "List files under a directory of the repository (recursive, skips node_modules/.git). Use '.' for the repo root.",
        strict: true,
        input_schema: {
            type: "object",
            properties: { dir: { type: "string", description: "Directory relative to the repo root" } },
            required: ["dir"],
            additionalProperties: false,
        },
    },
    {
        name: "read_file",
        description: "Read a text file from the repository. Lines are prefixed with their 1-based line number.",
        strict: true,
        input_schema: {
            type: "object",
            properties: { path: { type: "string", description: "File path relative to the repo root" } },
            required: ["path"],
            additionalProperties: false,
        },
    },
    {
        name: "search_code",
        description:
            "Search every file in the repository for a JavaScript regular expression. Returns matching lines as path:line: text.",
        strict: true,
        input_schema: {
            type: "object",
            properties: { pattern: { type: "string", description: "JavaScript regex source, e.g. parsePercent\\(" } },
            required: ["pattern"],
            additionalProperties: false,
        },
    },
    {
        name: "edit_file",
        description:
            "Replace one exact occurrence of old_text with new_text in a source file. old_text must match exactly once, " +
      "including whitespace. Test files cannot be edited: fix the code, not the tests.",
        strict: true,
        input_schema: {
            type: "object",
            properties: {
                path: { type: "string" },
                old_text: { type: "string" },
                new_text: { type: "string" },
            },
            required: ["path", "old_text", "new_text"],
            additionalProperties: false,
        },
    },
    {
        name: "run_tests",
        description: "Run the repository's test suite (npm test) and return whether it passed plus its output.",
        strict: true,
        input_schema: { type: "object", properties: {}, required: [], additionalProperties: false },
    },
];

export class ToolError extends Error {}

function resolveInRepo(root: string, rel: unknown): string {
    if (typeof rel !== "string" || rel.length === 0) {
        throw new ToolError("path must be a non-empty string");
    }
    const abs = path.resolve(root, rel);
    if (abs !== root && !abs.startsWith(root + path.sep)) {
        throw new ToolError(`path escapes the repository: ${rel}`);
    }
    return abs;
}

function isTestFile(root: string, abs: string): boolean {
    const rel = path.relative(root, abs);
    return rel.split(path.sep).includes("test") || /\.(test|spec)\.[cm]?[jt]sx?$/.test(rel);
}

async function walk(dir: string): Promise<string[]> {
    const out: string[] = [];
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
        if (SKIP_DIRS.has(entry.name)) {
            continue;
        }
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            out.push(...(await walk(full)));
        } else {
            out.push(full);
        }
    }
    return out;
}

function clip(text: string): string {
    if (text.length <= MAX_RESULT_CHARS) {
        return text;
    }
    // Keep the tail: test runners print the summary and failures last.
    return `[output clipped: showing last ${MAX_RESULT_CHARS} of ${text.length} chars]\n` + text.slice(-MAX_RESULT_CHARS);
}

export interface TestRun {
    passed: boolean;
    output: string;
    failing: number | null;
}

export function runTests(root: string, timeoutMs = 120_000): Promise<TestRun> {
    return new Promise((resolve) => {
        const child = spawn("npm", ["test", "--silent"], { cwd: root, env: { ...process.env, NO_COLOR: "1" } });
        let output = "";
        child.stdout.on("data", (d) => (output += d));
        child.stderr.on("data", (d) => (output += d));
        const timer = setTimeout(() => {
            child.kill("SIGKILL");
            output += `\n[killed after ${timeoutMs} ms]`;
        }, timeoutMs);
        child.on("close", (code) => {
            clearTimeout(timer);
            const m = output.match(/^ℹ fail (\d+)/m) ?? output.match(/^# fail (\d+)/m);
            resolve({ passed: code === 0, output: clip(output), failing: m ? Number(m[1]) : null });
        });
    });
}

/** Runs one tool call. Throws ToolError for bad input; the loop turns that into an is_error result. */
export async function executeTool(root: string, name: string, input: Record<string, unknown>): Promise<string> {
    switch (name) {
        case "list_files": {
            const dir = resolveInRepo(root, input.dir);
            const files = await walk(dir).catch(() => {
                throw new ToolError(`not a directory: ${input.dir}`);
            });
            return files.map((f) => path.relative(root, f)).sort().join("\n") || "(empty)";
        }
        case "read_file": {
            const file = resolveInRepo(root, input.path);
            const text = await fs.readFile(file, "utf8").catch(() => {
                throw new ToolError(`cannot read file: ${input.path}`);
            });
            return clip(text.split("\n").map((line, i) => `${String(i + 1).padStart(4)}  ${line}`).join("\n"));
        }
        case "search_code": {
            let re: RegExp;
            try {
                re = new RegExp(String(input.pattern));
            } catch (e) {
                throw new ToolError(`invalid regex: ${(e as Error).message}`);
            }
            const hits: string[] = [];
            for (const file of await walk(root)) {
                const lines = (await fs.readFile(file, "utf8")).split("\n");
                lines.forEach((line, i) => {
                    if (re.test(line)) {
                        hits.push(`${path.relative(root, file)}:${i + 1}: ${line.trim()}`);
                    }
                });
            }
            return clip(hits.join("\n") || "no matches");
        }
        case "edit_file": {
            const file = resolveInRepo(root, input.path);
            if (isTestFile(root, file)) {
                throw new ToolError("test files are read-only; change the code under test instead");
            }
            const oldText = String(input.old_text);
            const newText = String(input.new_text);
            const text = await fs.readFile(file, "utf8").catch(() => {
                throw new ToolError(`cannot read file: ${input.path}`);
            });
            const count = text.split(oldText).length - 1;
            if (oldText.length === 0 || count === 0) {
                throw new ToolError("old_text not found in file; read the file and copy it exactly");
            }
            if (count > 1) {
                throw new ToolError(`old_text matches ${count} times; include more surrounding lines`);
            }
            await fs.writeFile(file, text.replace(oldText, () => newText));
            return `edited ${input.path}`;
        }
        case "run_tests": {
            const r = await runTests(root);
            return `${r.passed ? "PASSED" : "FAILED"}\n\n${r.output}`;
        }
        default:
            throw new ToolError(`unknown tool: ${name}`);
    }
}
