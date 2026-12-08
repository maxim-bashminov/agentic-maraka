# bugfix-agent

An agent that takes a bug report, finds the root cause in a codebase, patches it, runs the tests, and retries with the failures until they pass. TypeScript on Node 26, using the Anthropic SDK with Claude Opus 5.5.

## Run it

```bash
npm install
ant auth login            # or: export ANTHROPIC_API_KEY=...
npm run agent             # fixes sample-repo using sample-repo/BUG_REPORT.md
```

Options: `--repo <dir>`, `--bug <file.md>`, `--max-attempts 3`, `--max-turns 25`, `--effort high`.

Each run copies the repo to `runs/<timestamp>/repo`, so the original stays broken and you can run it again. The run folder gets:

- `report.json`: fixed or not, attempts, tool calls, tool errors, tokens, cost, time, the model's root-cause summary
- `patch.diff`: the change it made
- `transcript.json`: the full conversation

## How it works

| Piece | Where |
|---|---|
| Tool-use loop on the Messages API (no framework) | `src/agent.ts`, the inner `for (turn …)` loop |
| Tools: `list_files`, `read_file`, `search_code`, `edit_file`, `run_tests` | `src/tools.ts` |
| Retry: after the model says it's done, the harness runs the suite itself and sends the failures back | `src/agent.ts`, the outer `attempts` loop |
| Guardrails: paths confined to the repo, test files read-only, exact-match edits only, test timeout | `src/tools.ts` |
| Cost and latency: prompt caching of the transcript; tokens and dollars tracked per run | `src/agent.ts` |
| Safety refusals fall back to another model on the server (`fallbacks: "default"`) | `src/agent.ts` |

## The sample bug

`sample-repo/` is a small pricing library. Checkout totals go negative for coupons entered as `"15%"`. The symptom is in `src/pricing.ts`, but the cause is in `src/util/percent.ts`. A patch at the call site makes the pricing tests pass but leaves `parsePercent` tests failing, so the agent has to find the real cause.

To try your own bug, point `--repo` at a project whose `npm test` fails and write the report as Markdown.
