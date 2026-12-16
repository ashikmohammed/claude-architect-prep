# Setup: connecting the labs to Claude

For runnable versions of all six scenarios, with demo data and live-tested commands, see [`samples/README.md`](samples/README.md).

The interactive app (`index.html`) needs nothing: open it in a browser.
The code in `scenarios/*/code/` is teaching code. It uses the real SDK APIs, but the
business backends (CRM, orders, payments, ticket API, invoice store) are stubs you replace.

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
pip install claude-agent-sdk anthropic pydantic mcp
npm install -g @anthropic-ai/claude-code      # the Agent SDK also uses this CLI
```

Checked against: claude-agent-sdk 0.2.190, anthropic 2.19.0, mcp 2.3.0, pydantic 2.14, Claude Code 2.1.341.

## 3. Run each lab

| Lab | Run from | Command | Replace first |
|---|---|---|---|
| S1 Support agent | `scenarios/01-*/code` | `python -c "import asyncio, agent_sdk; asyncio.run(agent_sdk.handle('Refund order A-4471'))"` (or `loop.run(...)`) | `crm`, `orders`, `payments`, `helpdesk` |
| S2 Claude Code | your own repo | copy `CLAUDE.md`, `.claude/` in, then `bash session.sh` | nothing |
| S3 Research | `scenarios/03-*/code` | `python -c "import asyncio, coordinator; asyncio.run(coordinator.research('EV battery market 2026'))"` | nothing (uses built-in WebSearch) |
| S4 Dev productivity | your own repo | copy `.mcp.json` + `tools/`, `export TICKETS_TOKEN=...`, `claude` | `tickets_api` client |
| S5 CI review | a GitHub repo | copy `.github/` + `CLAUDE.md`, add the secret, open a PR | nothing |
| S6 Extraction | `scenarios/06-*/code` | `python -c "import extract; print(extract.extract(open('invoice.txt').read()))"`; `python batch.py` submits a batch | `examples`, `save`, `resubmit` |
