# CCA Scenario Lab

Visual study app for the **Claude Certified Architect – Foundations** exam. Each of the
exam's six scenarios gets an interactive lab that links every design decision to its exam
domain and to the lines of code that implement it.

Domain names and weights below follow public summaries of the exam guide. Confirm them
against Anthropic's official exam guide.

## The exam at a glance

| Domain | Weight |
|---|---|
| D1 Agentic architecture & orchestration | 27% |
| D2 Tool design & MCP integration | 18% |
| D3 Claude Code configuration & workflows | 20% |
| D4 Prompt engineering & structured output | 20% |
| D5 Context management & reliability | 15% |

Each sitting draws 4 of the 6 scenarios at random, so prepare all six.

## Plan

| # | Scenario | Main domains | Lab picture | Status |
|---|---|---|---|---|
| 1 | Customer support resolution agent | D1, D2, D5 | Transit route map: request -> tools -> hooks -> escalation branch | **Built** |
| 2 | Code generation with Claude Code | D3, D5 | Layered CLAUDE.md stack, plan mode vs direct edit | Next |
| 3 | Multi-agent research system | D1, D2, D5 | Coordinator hub sending out subagents and merging findings | Planned |
| 4 | Developer productivity with Claude | D1, D2, D3 | Workbench of built-in tools, MCP servers and skills | Planned |
| 5 | Claude Code for continuous integration | D3, D4 | CI pipeline with headless runs and structured review output | Planned |
| 6 | Structured data extraction | D4, D5 | Document -> schema, with a validate-and-retry loop | Planned |

Every lab has the same five parts:

1. **Animated diagram** you step through, case by case
2. **Step card**: what happens, the trace, the exam domain, the exam trap
3. **Code panel**: the implementation, with the lines for the current step highlighted
4. **Tempting vs architect table**, each row linked to the code
5. **Practice questions**, each answer shown as tempting code vs architect code

## Folder layout

```
cca-prep/
├── index.html                  the app (published as an artifact)
├── tools/extract_code.js       pulls the code out of the app into scenarios/*/code
└── scenarios/
    ├── 01-customer-support-agent/
    │   ├── README.md           concepts, cases, traps, file guide
    │   ├── code/               agent_sdk.py, loop.py, quiz_answers.py, STEP_MAP.md
    │   └── assets/             screenshots of the lab
    ├── 02-code-generation-claude-code/   README.md brief, code/, assets/
    ├── 03-multi-agent-research/
    ├── 04-developer-productivity/
    ├── 05-claude-code-ci/
    └── 06-structured-data-extraction/
```

## Working on it

- The app is the single source of truth for the code. After you change code in `index.html`,
  run `node tools/extract_code.js` to regenerate the scenario's `code/` files.
- Open `index.html` in a browser to use the lab offline.
