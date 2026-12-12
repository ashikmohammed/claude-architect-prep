# Scenario 4: Developer productivity with Claude

**Main domains:** D1 Agentic architecture & orchestration, D2 Tool design & MCP integration, D3 Claude Code configuration & workflows

Developers use Claude Code with its built-in tools, a team MCP server for tickets, and skills for routine work. Follow a code question, a ticket fix and a release-notes run.

Open the lab at `index.html#s4` in the app.

![Developer productivity with Claude](assets/demo.png)

## Cases

| Case | Stations | Steps |
|---|---|---|
| Where is the retry logic? | Developer asks → Find files (Glob) → Search code (Grep) → Read & trace → Done | 5 |
| Fix ticket PAY-142 | Developer asks → MCP server → Search code (Grep) → Edit (blocked) → Read + Write → Done | 6 |
| Weekly release notes | Developer asks → Run a skill → Read & trace → MCP server → Done | 5 |

## Concepts and where they live in the code

| Domain | Concept | Code | First seen |
|---|---|---|---|
| D1 | Incremental exploration | `tool_trace.txt` | Where is the retry logic?, step 1 |
| D1 | Grounded answers | `tool_trace.txt` | Where is the retry logic?, step 5 |
| D1 | Task completion | `tool_trace.txt` | Fix ticket PAY-142, step 6 |
| D2 | Built-in tool choice | `tool_trace.txt` | Where is the retry logic?, step 2 |
| D2 | MCP configuration | `.mcp.json` | Fix ticket PAY-142, step 1 |
| D2 | MCP tool descriptions | `tools/tickets_server.py` | Fix ticket PAY-142, step 2 |
| D2 | Edit tool | `tool_trace.txt` | Fix ticket PAY-142, step 4 |
| D2 | Edit tool fallback | `tool_trace.txt` | Fix ticket PAY-142, step 5 |
| D2 | MCP resources | `tools/tickets_server.py` | Weekly release notes, step 3 |
| D2 | MCP scopes and secrets | `setup.sh` | Weekly release notes, step 4 |
| D3 | Skills | `.claude/skills/release-notes/SKILL.md` | Weekly release notes, step 1 |
| D5 | Reading only what you need | `tool_trace.txt` | Where is the retry logic?, step 4 |
| D5 | Context isolation | `.claude/skills/release-notes/SKILL.md` | Weekly release notes, step 2 |

Exact line numbers for every step: [`code/STEP_MAP.md`](code/STEP_MAP.md).

## Exam traps

| Decision | Tempting answer | Architect's answer | Domain |
|---|---|---|---|
| Find files by name | Grep, or find in Bash | Glob | D2 |
| Understand a large codebase | Read everything up front | Grep for entry points, Read and follow imports | D2 |
| Edit fails: text not unique | Retry the same Edit, or use sed | Add surrounding context; else Read + Write | D2 |
| Claude ignores your MCP tool | Tell it in the prompt to use the tool | Rewrite the tool description: what, inputs, when to use instead of others | D2 |
| The whole team needs the same MCP server | Each developer adds it at user scope | Project .mcp.json in git, secrets via ${ENV} | D2 |
| A routine multi-step workflow | Paste the same long prompt each time | A skill; forked when the work is verbose | D3 |
| Claude makes many calls to learn the catalog | A bigger context window | Expose the catalog as an MCP resource | D2 |

Practice questions with code for each answer: [`QUIZ.md`](QUIZ.md).

## Files

| File | Language | Lines |
|---|---|---|
| [`code/tool_trace.txt`](code/tool_trace.txt) | bash | 16 |
| [`code/tools/tickets_server.py`](code/tools/tickets_server.py) | python | 32 |
| [`code/.mcp.json`](code/.mcp.json) | json | 9 |
| [`code/setup.sh`](code/setup.sh) | bash | 8 |
| [`code/.claude/skills/release-notes/SKILL.md`](code/.claude/skills/release-notes/SKILL.md) | markdown | 14 |
| `scenario.js` | the lab's data: map, cases, tagged code, traps, quiz | |
| `assets/` | 4 screenshots of the lab | |

## Run it

From the repository root, after `pip install -r requirements.txt` (see [SETUP.md](../../SETUP.md)):

```bash
python lab.py 4 --dry-run   # no API key needed: local mocks, nothing sent to Claude
python lab.py 4             # live, once ANTHROPIC_API_KEY is set
```

These files make the lab runnable. They are hand-written, not generated from `scenario.js`:

| File | What it is |
|---|---|
| `code/run.py` | Run Scenario 4, developer productivity, against a local ticket system mock. |
| `code/src/` | 3 sample files for the lab |
| `code/tools/tickets.json` | the mock ticket system's data |
| `code/tools/tickets_api.py` | A local mock of the ticket system client that tickets_server.py imports. |

The code is a teaching implementation. What it calls besides Claude is a small local mock or sample; swap in your own. Check SDK and CLI details against the version you install.
