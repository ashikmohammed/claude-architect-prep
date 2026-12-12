# CCA Scenario Lab

Visual study app for the **Claude Certified Architect – Foundations** exam. Each of the
exam's six scenarios has an interactive lab that links every design decision to its exam
domain and to the lines of code that implement it.

Domain names and weights below follow public summaries of the exam guide. Confirm them
against Anthropic's official exam guide.

![Scenario 3 lab](scenarios/03-multi-agent-research/assets/demo.png)

## Setup: connecting to Claude

**Just studying?** Open `index.html` in a browser. The labs, code panels and quizzes run
offline and need no account or key. Add `#s3` to the URL to jump to Scenario 3.

**Running the lab code against Claude?** Five steps. [SETUP.md](SETUP.md) has the
per-lab details.

1. **Get an API key.** Sign in at [platform.claude.com](https://platform.claude.com),
   add billing credit, then go to **Settings → API keys → Create key**. Copy it now;
   it is shown once.
2. **Store the key outside git.**
   ```bash
   cp .env.example .env          # .env is in .gitignore
   # edit .env: ANTHROPIC_API_KEY=sk-ant-...
   set -a; source .env; set +a   # load it into this shell (the labs read env vars)
   ```
   On Windows PowerShell: `$env:ANTHROPIC_API_KEY = "sk-ant-..."`.
3. **Install the Python SDKs** (Python 3.10 or newer):
   ```bash
   python3 -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
   pip install -r requirements.txt
   ```
   This installs `claude-agent-sdk` (S1, S3), `anthropic` (S1 `loop.py`, S6),
   `mcp` (S4) and `pydantic` (S6). The Agent SDK bundles the Claude Code CLI it drives,
   so the Python labs need nothing else.
4. **Install Claude Code** for the S2 and S4 labs (S5 runs it inside GitHub Actions):
   ```bash
   curl -fsSL https://claude.ai/install.sh | bash   # macOS, Linux, WSL
   irm https://claude.ai/install.ps1 | iex           # Windows PowerShell
   claude --version
   ```
   Then run `claude` and sign in with a Claude Pro/Max/Team/Enterprise plan or a
   Console account. If `ANTHROPIC_API_KEY` is set, Claude Code offers to use the key instead.
5. **Check the connection:**
   ```bash
   python -c "import anthropic; r = anthropic.Anthropic().messages.create(model='claude-opus-5-5', max_tokens=50, messages=[{'role':'user','content':'Say hello'}]); print(r.content[0].text)"
   ```
   A greeting means you are connected. `AuthenticationError` means the key is not loaded
   in this shell; repeat step 2.

### Run each lab

| Lab | Needs | Run |
|---|---|---|
| S1 Support agent | API key | `cd scenarios/01-*/code` then `python -c "import asyncio, agent_sdk; asyncio.run(agent_sdk.handle('Refund order A-4471'))"` |
| S2 Claude Code | Claude Code | copy `code/CLAUDE.md` and `code/.claude/` into your own repo, run `claude`, follow `session.sh` |
| S3 Research | API key | `cd scenarios/03-*/code` then `python -c "import asyncio, coordinator; asyncio.run(coordinator.research('EV battery market 2026'))"` |
| S4 Dev productivity | Claude Code, `TICKETS_TOKEN` | copy `code/.mcp.json` and `code/tools/` into your repo, run `claude`, approve the `tickets` server |
| S5 CI review | GitHub repo secret | copy `code/.github/` and `code/CLAUDE.md` into a repo, add `ANTHROPIC_API_KEY` under Settings → Secrets and variables → Actions, open a PR |
| S6 Extraction | API key | `cd scenarios/06-*/code`, add an `examples.py`, then `python -c "import extract; print(extract.extract(open('invoice.txt').read()))"` |

The backends (CRM, orders, payments, ticket API, invoice store) are stubs. A lab connects
to Claude as soon as the key is set, but a tool call fails until you replace its stub.
SETUP.md lists what to replace in each lab.

## The exam at a glance

| Domain | Weight |
|---|---|
| D1 Agentic architecture & orchestration | 27% |
| D2 Tool design & MCP integration | 18% |
| D3 Claude Code configuration & workflows | 20% |
| D4 Prompt engineering & structured output | 20% |
| D5 Context management & reliability | 15% |

Each sitting draws 4 of the 6 scenarios at random, so prepare all six.

## The six labs

| # | Scenario | Main domains | Cases | Code shown |
|---|---|---|---|---|
| 1 | [Customer support resolution agent](scenarios/01-customer-support-agent/) | D1, D2, D5 | $89 refund · $1,240 refund · asks for a person | Agent SDK tools and hooks, the agentic loop |
| 2 | [Code generation with Claude Code](scenarios/02-code-generation-claude-code/) | D3, D5 | Multi-file migration · one-line fix · new teammate | CLAUDE.md, rules, settings hooks, a forked skill |
| 3 | [Multi-agent research system](scenarios/03-multi-agent-research/) | D1, D2, D5 | Market report · search times out · narrow decomposition | Coordinator and subagents, structured findings |
| 4 | [Developer productivity with Claude](scenarios/04-developer-productivity/) | D1, D2, D3 | Retry logic question · ticket fix · release notes | Built-in tools, MCP server, .mcp.json, skill |
| 5 | [Claude Code for continuous integration](scenarios/05-claude-code-ci/) | D3, D4 | Small PR · noisy reviews · 40-file PR | GitHub Actions, review prompt, JSON schema |
| 6 | [Structured data extraction](scenarios/06-structured-data-extraction/) | D4, D5 | Clean invoice · totals don't add up · 50,000 overnight | Pydantic schema, validate-retry, batches |

Every lab has the same five parts:

1. **Route map** you step through, case by case; blocked calls turn coral
2. **Step card**: what happens, the trace, the exam domain, the exam trap
3. **Code panel**: the implementation, with the lines for the current step highlighted
4. **Tempting vs architect table**, each row linked to the code
5. **Six practice questions**, each answer shown as tempting code vs architect code

## Folder layout

```
cca-prep/
├── index.html                  the app: one engine for all six labs (#s1 … #s6)
├── SETUP.md                    per-lab setup and run details
├── requirements.txt            Python SDKs the labs use
├── .env.example                copy to .env and add your API key
├── tools/
│   ├── check_scenarios.js      checks every lab's data (stations, highlights, links)
│   └── extract_code.js         writes code/, STEP_MAP.md, QUIZ.md, README.md per lab
└── scenarios/
    └── 0N-<name>/
        ├── scenario.js         the lab's data: map, cases, tagged code, traps, quiz
        ├── README.md           cases, concepts → code, traps, files (generated)
        ├── QUIZ.md             questions with tempting vs architect code (generated)
        ├── code/               the implementation as real files + STEP_MAP.md (generated)
        └── assets/             screenshots: demo, code panel, traps, quiz
```

## Working on it

- Each lab's `scenario.js` is the single source of truth. After editing one, run:
  ```bash
  node tools/check_scenarios.js   # every step must land on a station and highlight code
  node tools/extract_code.js      # regenerate code/, STEP_MAP.md, QUIZ.md, README.md
  ```
- Open `index.html` in a browser to use the labs offline; add `#s3` to open Scenario 3.
- The code is a teaching implementation. Backends are stubs and nothing has been run
  against live services; check SDK and CLI details against the versions you install.
