# Working samples: the six exam scenarios

Runnable versions of the six scenarios of the **Claude Certified Architect – Foundations**
exam. The labs in `scenarios/` explain each design and the code behind it. These samples
run that design against Claude for real, on small invented data.

| # | Sample | Built on | Main domains | Run |
|---|---|---|---|---|
| 1 | [Customer support agent](s1_support_agent/) | Agent SDK: in-process MCP tools, hooks | D1, D2, D5 | `python run.py refund-89` |
| 2 | [Code generation with Claude Code](s2_claude_code/) | Claude Code CLI: CLAUDE.md, rules, hooks, skill | D3, D5 | `bash run.sh fix` |
| 3 | [Multi-agent research](s3_research/) | Agent SDK: coordinator and subagents | D1, D2, D5 | `python coordinator.py` |
| 4 | [Developer productivity](s4_dev_productivity/) | Claude Code and a real MCP server (stdio) | D1, D2, D3 | `bash run.sh ticket` |
| 5 | [Claude Code in CI](s5_ci_review/) | `claude -p` with a JSON schema, GitHub Actions | D3, D4 | `bash run_local.sh small` |
| 6 | [Structured data extraction](s6_extraction/) | Claude API `messages.parse`, Batches; or Agent SDK | D4, D5 | `python run.py` |

## Setup

```bash
# from the repo root
python3 -m venv .venv && source .venv/bin/activate
pip install claude-agent-sdk anthropic pydantic mcp
npm install -g @anthropic-ai/claude-code
claude            # sign in once, and accept the trust prompt for this folder
```

Credentials:

- **Samples 1 to 5 and sample 6's `run.py`:** use your Claude Code login (subscription or
  Console). No API key is needed.
- **Sample 6 `batch.py` and sample 6 with `EXTRACT_BACKEND=api`:** need the Claude API. Run
  `ant auth login`, or set `ANTHROPIC_API_KEY`.
- **Sample 5 in GitHub Actions:** needs the repo secret `ANTHROPIC_API_KEY`.

Every live run uses your plan's usage or bills your account. A multi-agent run (sample 3) or a
large-PR review (sample 5 `large`) uses several times what one prompt does.

**Offline checks (no model, a few seconds):** `bash samples/check_all.sh`

---

## 1. Customer support agent: `s1_support_agent/`

```bash
cd samples/s1_support_agent
python run.py refund-89      # verify, look up, refund; the first payment call times out
python run.py refund-1240    # the records disagree and the amount is over the limit: structured handoff
python run.py human          # the customer asks for a person: escalate at once
python run.py "any message"  # your own case
python test_offline.py       # hooks and tools, no model
```

| Exam idea | Where |
|---|---|
| Four tools whose descriptions say when to use them, in one in-process MCP server | `agent.py` `_tools()` |
| `allowed_tools` and `tools=[]`: exactly those four tools, no built-ins | `agent.py` `_build_options()` |
| PreToolUse hook enforces policy in code: verify first, $500 limit, reason names the alternative | `refund_gate` |
| PostToolUse hook trims a 40-field record to 6 fields and turns the Unix time into an ISO date | `trim_order` |
| UserPromptSubmit hook re-sends exact case facts each turn | `inject_case_facts` |
| Structured errors (`errorCategory`, `isRetryable`, `is_error`) | `error()`, `process_refund` |
| A handoff a person can act on: IDs, what was checked, reason, suggested next step | `escalate_to_human`, written to `out/tickets.json` |

## 2. Code generation with Claude Code: `s2_claude_code/`

`project/` is a small Python library with a planted bug: `paginate()` drops the last page
when the item count is an exact multiple of the page size. Each run copies it to
`work/<case>/` and runs `claude -p` there.

```bash
cd samples/s2_claude_code
bash run.sh fix     # a precise prompt, no plan mode; the hook runs the tests after every edit
bash run.sh plan    # a multi-file change in plan mode: a plan only, no files changed
bash run.sh skill   # /map-usages runs in a forked Explore subagent and returns a table
```

| Exam idea | Where |
|---|---|
| Project memory: commands, conventions, layout | `project/CLAUDE.md` |
| A rule that loads only for matching paths (`paths: tests/**`) | `project/.claude/rules/testing.md` |
| Permissions: allow the test command, deny `.env` reads and `git push` | `project/.claude/settings.json` |
| A PostToolUse hook that compiles and tests each edit; exit code 2 sends failures back to Claude | `project/.claude/hooks/run_tests.py` |
| A skill with `context: fork` and `agent: Explore` | `project/.claude/skills/map-usages/SKILL.md` |
| Plan mode for a broad change, a direct prompt for a clear fix | `run.sh` |

Claude Code applies a project's `settings.json` (its permissions and hooks) only in a
**trusted** folder. `work/` stays inside this repo, so accepting the trust prompt once at
the repo root covers it. `work/fix/.claude/hook-runs.log` shows each time the hook ran.

## 3. Multi-agent research: `s3_research/`

```bash
cd samples/s3_research
python coordinator.py                     # local corpus + dataset -> out/report.md
python coordinator.py --simulate-timeout  # the first corpus read fails, as a source outage would
python coordinator.py --web               # adds a web_search subagent (WebSearch, WebFetch)
```

The corpus is two invented reports that disagree: 2.61 million units, down 4%, against
2.84 million, up 3%, because one source counts hybrid units. A CSV supports the first figure.

| Exam idea | Where |
|---|---|
| Subagents, each with only the tools it needs, defined with `AgentDefinition` | `AGENTS` |
| The coordinator decomposes the question and delegates in parallel, with full context in each prompt | `COORDINATOR_PROMPT`, and the `[delegate]` lines in the output |
| Delegation enforced in code: a hook denies source tools to the main thread (no `agent_id`) | `Trace.on_source_tool` |
| Subagents run in the foreground (`run_in_background: false` set by a PreToolUse hook) | `Trace.on_agent_call` |
| A shared findings shape with `status` and `error`, so a failure isn't an empty result | `FINDINGS_SHAPE` |
| The final report as structured output: claims with sources, conflicts kept, gaps listed | `REPORT_SCHEMA` |

One thing found while building this sample: if the coordinator leaves `run_in_background`
out of an Agent call, the CLI can start that subagent in the background. The coordinator
then writes its report before any findings arrive. The PreToolUse hook prevents that.

## 4. Developer productivity: `s4_dev_productivity/`

```bash
cd samples/s4_dev_productivity
python check_mcp.py          # MCP client over stdio: tools, errors, resource (no model)
bash run.sh explore          # how does retry work? built-in Grep/Read plus ticket lookups
bash run.sh ticket           # fix PAY-142 from the ticket, test it, comment on the ticket
bash run.sh release-notes    # forked skill: git log since v1.0 plus get_ticket, grouped by owner
```

| Exam idea | Where |
|---|---|
| An MCP server with clear tool descriptions and trimmed results | `tools/tickets_server.py` |
| Annotations: read-only tools, and one write tool marked as such | `READ_ONLY`, `add_comment` |
| Structured tool errors and input validation | `fail()` |
| A resource for catalog data (`tickets://components`) | `components()` |
| Project `.mcp.json` with env-var expansion; secrets stay out of the file | `.mcp.json` |
| A skill restricted to the tools it needs | `.claude/skills/release-notes/SKILL.md` |

`run.sh` passes the server with `--mcp-config ... --strict-mcp-config`, so it works without
approving the project's `.mcp.json`. To use the server in your own session, copy
`.mcp.json` and `tools/` into a repo, set `TICKETS_PYTHON` to a Python that has `mcp`
installed, and run `claude`.

## 5. Claude Code in CI: `s5_ci_review/`

```bash
cd samples/s5_ci_review
bash run_local.sh small   # a 2-file PR: one review pass
bash run_local.sh large   # a 7-file PR: per-file passes, then a cross-file pass
bash run_local.sh rerun   # the same PR twice: the second run posts nothing new
```

The demo PR contains a float used for money, SQL built with string formatting, a public
return shape changed without a version bump, and a caller left unchanged. It also includes
style-only edits that must not be reported.

| Exam idea | Where |
|---|---|
| Headless `claude -p` with `--output-format json --json-schema`, read-only tools, `--max-turns` | `.github/review.sh` |
| A prompt with explicit criteria, severity definitions, one example to report and one to skip | `.github/review-prompt.md` |
| Review rules kept in the repo | `CLAUDE.md` |
| Findings read from `structured_output`, never parsed from prose; de-duplicated against `prior.json` | `.github/post_findings.py` |
| The exit code is the merge gate (any high finding blocks) | `post_findings.py` |
| Large PRs: one pass per file, then a cross-file pass | `review.sh` (`LARGE_PR_FILES`) |
| The real workflow, which rebuilds `prior.json` from earlier PR comments | `.github/workflows/claude-review.yml` |

To use it on GitHub: copy `.github/` and `CLAUDE.md` into a repository, add the
`ANTHROPIC_API_KEY` secret, and open a pull request.

## 6. Structured data extraction: `s6_extraction/`

```bash
cd samples/s6_extraction
python run.py                  # extract docs/*.txt, validate, retry once, route -> out/results.jsonl
python test_offline.py         # validation, retry feedback and routing, no model
python batch.py --dry-run      # build the batch requests (nothing sent)
python batch.py submit         # Claude API: submit overnight, 50% price
python batch.py collect <id>   # poll, validate, route, list what to resubmit
```

The three documents are a clean invoice, one whose printed total doesn't add up (a digit
swap in the source), and one with a day/month date, no PO number and a smudged note.

| Exam idea | Where |
|---|---|
| One Pydantic schema: nullable fields, an `other` + detail enum, `low_confidence_fields` | `schema.py` |
| `messages.parse(output_format=Invoice)`; the same schema made strict for batches and the Agent SDK | `extract.py` |
| A few-shot example showing null for a missing field and a low-confidence field | `EXAMPLES` |
| Arithmetic checked in code; the retry gets the specific failing checks | `validate.py` `check`, `process` |
| A retry can't fix a wrong source document, so stop and route it to a person | `process(max_retries=1)`, `route` |
| Batches: `custom_id` per document, results in any order, resubmit failures | `batch.py` |

`run.py` uses the Claude API when `ANTHROPIC_API_KEY` is set and the Agent SDK otherwise.
`EXTRACT_BACKEND=api` or `EXTRACT_BACKEND=agent-sdk` forces one.

---

## What was verified

Run on 2026-12-15 with claude-agent-sdk 0.2.193, anthropic 2.20.0, mcp 2.3.0 and Claude Code
2.1.347, using a Claude Code login:

- **Run live with these results:**
  - **Sample 1:** all three cases.
  - **Sample 2:** `fix`. Claude fixed the bug and added a test; the hook ran twice.
  - **Sample 2:** `plan` (no files changed) and `skill`.
  - **Sample 3:** `--simulate-timeout`. Three parallel subagents ran, and the report keeps both conflicting figures.
  - **Sample 4:** all three cases. The ticket comment was written through MCP.
  - **Sample 5:** `small` (2 high findings, merge blocked) and `large` (5 high findings, including the cross-file caller).
  - **Sample 6:** `run.py` with the Agent SDK backend (2 stored, 1 sent to review).
- **Not run (needs the Claude API or GitHub):**
  - Sample 6's API backend and `batch.py submit`/`collect`.
  - Sample 3 `--web` and sample 5 `rerun`.
  - The GitHub Actions workflow. Its YAML and its jq filter were checked locally.

Claude's answers differ from run to run. In the $1,240 case Claude escalated before trying
a refund, so the $500 deny didn't fire live; `test_offline.py` checks that path directly.
