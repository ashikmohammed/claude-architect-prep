# Setup: connecting the labs to Claude

The interactive app (`index.html`) needs nothing: open it in a browser.
The code in `scenarios/*/code/` is teaching code. It uses the real SDK APIs, and every
business system it calls (CRM, orders, payments, ticket API, invoice store, GitHub) is a
small local mock with sample data, so each lab runs end to end on your machine.

## 1. Get credentials

| What you run | How it authenticates |
|---|---|
| Python labs (S1, S3, S6) | `ANTHROPIC_API_KEY` from console.anthropic.com → API keys |
| Claude Code labs (S2, S4) | run `claude`, then `/login` (Claude subscription or Console account) |
| CI lab (S5) | repo secret `ANTHROPIC_API_KEY` (Settings → Secrets and variables → Actions) |

```bash
export ANTHROPIC_API_KEY=sk-ant-...   # never commit this; put it in your shell profile or a .env
```

## 2. Install

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt               # anthropic, claude-agent-sdk, mcp, pydantic
npm install -g @anthropic-ai/claude-code      # S1 (Agent SDK), S2-S5 use this CLI
```

Checked against: claude-agent-sdk 0.2.193, anthropic 2.20.0, mcp 2.3.0, pydantic 2.14, Claude Code 2.1.346, Node 22.23.
S2 needs Node 22.18 or later (it runs the sample's TypeScript tests with Vitest).

## 3. Run each lab

One command per lab, from the repository root:

```bash
python lab.py 1 --dry-run     # no key needed: mocks run for real, nothing is sent to Claude
python lab.py 1               # live once ANTHROPIC_API_KEY is set (or pass --live)
python lab.py all --dry-run   # every lab, as a quick check after you change something
```

| Lab | Dry run shows | Live run does | Mocks and samples |
|---|---|---|---|
| S1 Support agent | the 3 cases through `loop.py` with scripted tool calls: the refund gate blocking, the timeout retry, the $500 limit, the handoff | each case through `agent_sdk.handle()`; `--loop` uses the Messages API loop instead | `backends.py` (CRM, orders, payments, helpdesk), `fixtures/` |
| S2 Claude Code | the config (settings, hook, rule, skill), a sample project with the `paginate()` bug | case B's prompt with `claude -p` in a temp copy, then `npm test` | `sample_repo/` |
| S3 Research | each subagent's tools, the local files, checks on a failed search result | `coordinator.research()`; `--question` to ask your own | `corpus/`, `data/` (fictional figures) |
| S4 Dev productivity | the MCP server from `.mcp.json`, called over MCP: tools, a not-found error, search, the components resource | the 3 cases with `claude -p` in a temp git copy | `tools/tickets_api.py`, `tools/tickets.json`, `src/` |
| S5 CI review | a sample review checked against the schema, posted with a fake `gh`, gating the merge | the workflow's `claude -p` command on the sample diff | `sample/pr.diff`, `sample/review.json`, `sample/bin/gh` |
| S6 Extraction | 3 invoices through extract, validate-retry and routing; the batch built and read back by `custom_id`; the audit sample | the same invoices through the API; `--batch` also submits and waits for a batch | `store.py`, `examples.py`, `invoices/` |

Each runner is `scenarios/0N-*/code/run.py` and takes `--help`. To use your real systems,
replace the mock named in the last column; the lab code that calls it stays the same.

To use the configs in your own projects instead: copy S2's `CLAUDE.md` and `.claude/`,
S4's `.mcp.json` and `tools/`, or S5's `.github/` and `CLAUDE.md` into your repo.
