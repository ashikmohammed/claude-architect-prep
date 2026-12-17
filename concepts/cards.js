/* Core concept cards: the ideas each scenario's questions test.
   Each card lists the exam-guide task statements it covers; every practice and mock question
   maps to exactly one card in its scenario by (scenario, task statement).
   Fields: id, t (title), ts (task statements), idea (one line), pts (details),
   vs [tempting, right], rule (exam rule of thumb), code (optional {lang, src}). */
(function(){
const C={
1:[
{id:'loop',t:'The agent loop and conversation history',ts:['1.1'],
 idea:'An agent is a loop: send the conversation, run the tools Claude asks for, append the results, repeat until Claude says it is done.',
 pts:['<b>stop_reason</b> drives the loop: <code>"tool_use"</code> means run tools and continue; <code>"end_turn"</code> means finished.','Each <code>tool_result</code> goes in a user message right after the assistant message holding its <code>tool_use</code>, with matching ids.','Send the full history every request. The API keeps no memory between calls.','Let the model choose tools from context; hard-coded sequences break on requests they did not anticipate. Enforce only the orderings that matter, in code.','An iteration cap is a safety net, never the main stop condition. Do not parse the reply text for "done".'],
 vs:['Stop when the reply contains text, or after N iterations.','Stop when stop_reason is "end_turn".'],
 rule:'If an answer decides when to stop by reading Claude’s words, it is wrong.',
 code:{lang:'py',src:'while True:\n    r = client.messages.create(model=M, tools=tools, messages=history, max_tokens=1024)\n    history.append({"role": "assistant", "content": r.content})\n    if r.stop_reason != "tool_use":\n        break\n    history.append({"role": "user", "content": run_tools(r.content)})'}},
{id:'gates',t:'Enforced workflows, multi-issue requests and handoffs',ts:['1.4'],
 idea:'When an ordering or limit must hold every time (verify before refund, $500 cap), enforce it with code gates, not prompt wording.',
 pts:['<b>Prerequisite gate:</b> track "verified" in session state when get_customer succeeds, and block lookup_order and process_refund until it is set.','Check <b>cumulative</b> amounts per order or case, so a $1,200 refund cannot slip through as three $400 refunds.','<b>Multi-concern messages:</b> split into separate items, investigate each (in parallel where possible) with shared context, then reply once.','<b>Structured handoff</b> to humans: customer id, root cause, amounts, what was tried, recommended action. The human does not have the transcript.'],
 vs:['"Always verify first" in the system prompt.','A PreToolUse gate that blocks refunds until the customer is verified.'],
 rule:'Financial or compliance rule + "sometimes fails" = move it from the prompt into code.'},
{id:'hooks',t:'Hooks: intercept tool calls and results',ts:['1.5'],
 idea:'Agent SDK hooks run your code around every tool call: PreToolUse can block a call, PostToolUse can rewrite what Claude sees.',
 pts:['<b>PreToolUse:</b> deny with a reason that redirects, for example "Over $500: use escalate_to_human". Never silently drop the call or crash the session.','<b>PostToolUse:</b> normalise data before the model reads it: Unix vs ISO timestamps, numeric status codes into names. Also trim 40 fields down to the 5 that matter.','Hooks are deterministic; prompt instructions are probabilistic. Style and tone stay in the prompt.'],
 vs:['Explain the date formats and status codes in the system prompt.','A PostToolUse hook that converts them before Claude sees the result.'],
 rule:'Block or check before the call → PreToolUse. Clean or shrink the result → PostToolUse.',
 code:{lang:'py',src:'async def refund_gate(input_data, tool_use_id, ctx):\n    if input_data["tool_input"]["amount"] > 500:\n        return {"hookSpecificOutput": {"hookEventName": "PreToolUse",\n            "permissionDecision": "deny",\n            "permissionDecisionReason": "Over $500: use escalate_to_human."}}\n    return {}'}},
{id:'tools',t:'Tool descriptions, tool count and tool_choice',ts:['2.1','2.3'],
 idea:'Claude chooses tools by reading their descriptions, so selection quality depends on clear, distinct descriptions and a small, focused tool set.',
 pts:['A good description says what the tool does, the input format, an example, and when to use it <b>instead of</b> a similar tool.','Check the system prompt for broad keyword instructions ("always check the account first") that override good descriptions.','Too many tools (18 instead of 4–5) makes selection less reliable. Give the agent only the tools its role needs.','<b>tool_choice:</b> "auto" lets Claude reply in text; "any" forces some tool; {"type":"tool","name":…} forces one specific tool (for example get_customer on the first turn), then switch back to "auto".'],
 vs:['A routing classifier in front of the agent.','Rewrite the two tool descriptions so they no longer overlap.'],
 rule:'Wrong tool chosen? The first fix is the description, not new infrastructure.'},
{id:'errors',t:'Structured tool errors',ts:['2.2'],
 idea:'A tool error should tell the agent what kind of failure it was and whether retrying could help, so it can choose the right recovery.',
 pts:['Categories: <b>transient</b> (timeout: retry), <b>validation</b> (bad input: fix and retry), <b>business</b> (policy: explain, do not retry), <b>permission</b> (escalate).','Return <code>isError</code> with <code>errorCategory</code>, <code>isRetryable</code> and a customer-friendly message.','An access failure must not look like a valid empty result. "No orders found" during an outage misleads the customer.','"Operation failed" gives the agent nothing to act on, so it retries pointlessly or blames a "technical problem".'],
 vs:['Return "Operation failed" or an empty list.','Return {errorCategory: "business", isRetryable: false, message: "…"}.'],
 rule:'Could a retry succeed? The error must say so explicitly.',
 code:{lang:'json',src:'{"isError": true,\n "errorCategory": "business",\n "isRetryable": false,\n "message": "Refunds over $500 need a manager."}'}},
{id:'mcp',t:'MCP tools and resources for the support backend',ts:['2.4'],
 idea:'The backend is exposed through MCP: tools for actions, resources for catalogues of content the agent should know about up front.',
 pts:['<b>Resources</b> (for example the list of policy documents) give visibility without exploratory tool calls.','Tools are discovered when the client connects. A tool added later appears after a reconnect, or straight away if the server sends a list_changed notification.','Tools from every configured server are available at the same time.'],
 vs:['Paste every policy into the system prompt.','Expose the policy catalogue as an MCP resource.'],
 rule:'Things to look up → resource. Things to do → tool.'},
{id:'context',t:'Keeping facts straight in long conversations',ts:['5.1'],
 idea:'Long conversations lose exact details through summarisation and noise, so pin the facts that matter outside the summarised history.',
 pts:['A <b>case facts</b> block (amounts, dates, order ids, promises made) is included in every prompt and never summarised.','For several issues in one session, keep a structured layer per issue (order id, amount, status).','Trim verbose tool results before they pile up in the context.','Always send the conversation history; sending only the latest message makes the agent forget.'],
 vs:['A bigger context window, or "be careful with numbers".','A persistent case-facts block outside the summarised history.'],
 rule:'Numbers drifting late in a conversation = a context design problem, not a model problem.'},
{id:'escalate',t:'When to escalate, and when not to',ts:['5.2'],
 idea:'Escalate for explicit requests, policy gaps or exceptions, and lack of progress. Do not escalate just because a customer is upset or the case looks complex.',
 pts:['<b>Explicit request for a human:</b> honour it immediately, without investigating first.','<b>Frustrated, but the issue is fixable:</b> acknowledge it, offer the fix, and escalate if they ask again.','<b>Policy silent or an exception needed</b> (for example a competitor price match): escalate; do not invent policy either way.','<b>Several matching accounts:</b> ask for another identifier; never guess.','Sentiment scores and self-reported confidence are poor proxies for complexity. Explicit criteria with few-shot examples calibrate escalation.'],
 vs:['Escalate when sentiment is negative or confidence is low.','Explicit escalation criteria, with examples, in the prompt.'],
 rule:'Customer asks → escalate now. Policy is silent → escalate. Customer is annoyed → try to resolve first.'}
],
2:[
{id:'claudemd',t:'The CLAUDE.md hierarchy',ts:['3.1'],
 idea:'Instructions load from several levels; where you put a rule decides who gets it.',
 pts:['<b>User</b> (~/.claude/CLAUDE.md): only you, never shared through git.','<b>Project</b> (./CLAUDE.md or .claude/CLAUDE.md): the whole team, committed.','<b>Directory</b> (a CLAUDE.md in a subfolder): rules that apply only inside that folder.','<b>@import</b> keeps files modular: each package imports only the standards it needs.','Split a huge CLAUDE.md into topic files in <b>.claude/rules/</b>.','<b>/memory</b> shows which memory files are loaded, which is how you diagnose "works on my machine".','<b>Pick the mechanism by the kind of requirement</b> (guide v1.2): a <b>preference</b> goes in CLAUDE.md; a <b>prohibition</b> goes in a settings permission rule (deny); an <b>action that must run every time</b> goes in a hook. Permission rules and hooks are enforced configuration; CLAUDE.md is guidance.','Deny rules are checked before allow rules, so a personal allow cannot override a team deny.'],
 vs:['Send the new teammate a copy of your personal file.','Move team rules into the committed project CLAUDE.md.'],
 rule:'Team rules missing for one person? They are in a user-level file.'},
{id:'skills',t:'Slash commands and skills',ts:['3.2'],
 idea:'CLAUDE.md is always loaded; commands and skills are invoked on demand for specific tasks.',
 pts:['<b>.claude/commands/</b> or <b>.claude/skills/</b> in the repo: shared with the team. <b>~/.claude/…</b>: personal.','Skill frontmatter: <b>context: fork</b> runs it in an isolated sub-agent context, so verbose output stays out of the main conversation.','<b>allowed-tools</b> restricts which tools the skill can use (for example no Bash for a file generator).','<b>argument-hint</b> shows the argument a skill expects, so developers supply it.','For a personal variant of a team skill, create it in ~/.claude/skills/ under a <b>different name</b>.'],
 vs:['Put the long, occasional workflow in CLAUDE.md.','Make it a skill, with context: fork if its output is verbose.'],
 rule:'Always applies → CLAUDE.md. Sometimes needed → skill. Noisy → context: fork.',
 code:{lang:'yaml',src:'---\nname: analyze-deps\ndescription: Map dependency usage across packages\ncontext: fork\nallowed-tools: Read, Grep, Glob\nargument-hint: "[package]"\n---'}},
{id:'rules',t:'Path-scoped rules',ts:['3.3'],
 idea:'A .claude/rules/ file with a paths glob loads only when Claude edits matching files, wherever they live.',
 pts:['<code>paths: ["terraform/**/*"]</code> for infrastructure; <code>["**/*.test.tsx"]</code> for tests spread across the codebase.','Better than a directory CLAUDE.md when the files are scattered across many folders.','Less irrelevant context and fewer tokens than putting everything in the root file.'],
 vs:['A CLAUDE.md copied into every folder that has tests.','One rules file with paths: ["**/*.test.tsx"].'],
 rule:'Same convention, files in many places → glob rule.',
 code:{lang:'yaml',src:'---\npaths: ["**/migrations/**/*"]\n---\nMigrations must be reversible and include a down step.'}},
{id:'plan',t:'Plan mode or direct execution',ts:['3.4'],
 idea:'Plan mode explores and designs before any edits. Use it when the change is large, architectural, or has several valid approaches.',
 pts:['<b>Plan mode:</b> monolith to services, a migration touching 45+ files, choosing between designs with different infrastructure.','<b>Direct:</b> a one-function bug with a clear stack trace, a single validation check.','Common pattern: plan the migration, then execute the plan directly.','The <b>Explore</b> subagent keeps verbose discovery out of the main context and returns a summary.'],
 vs:['Start editing and let the design emerge.','Plan mode first, because the complexity is already known.'],
 rule:'If the task statement already says "many files" or "architecture", choose plan mode.'},
{id:'iterate',t:'Iterating towards the right result',ts:['3.5','4.2'],
 idea:'When prose instructions give inconsistent results, show concrete examples or tests instead of writing more prose.',
 pts:['2–3 <b>input/output examples</b> pin down a transformation.','<b>Test-first:</b> write tests for behaviour and edge cases, then iterate by sharing the failures.','The <b>interview pattern:</b> have Claude ask you questions (for example about cache invalidation or failure modes) before building in an unfamiliar domain.','<b>Interacting</b> problems: describe them all in one message. <b>Independent</b> ones: fix them one at a time.','Specific edge-case tests (a null email, say) fix edge-case bugs; "handle nulls properly" does not.'],
 vs:['A longer, more detailed description.','Two or three concrete examples, or a failing test.'],
 rule:'Inconsistent output → examples. Unknown domain → interview first.'},
{id:'settings',t:'settings.json: permissions and hooks',ts:['3.x'],
 idea:'.claude/settings.json holds the team’s permissions and hooks: commands Claude Code runs itself, every time, at set moments.',
 pts:['A <b>PostToolUse</b> hook on Edit|Write can run Prettier on every file Claude changes, so formatting no longer depends on remembering an instruction.','Command hooks receive JSON on stdin (for example <code>tool_input.file_path</code>).','<b>permissions</b> allow or deny tools and commands for everyone who uses the repo.','Committed in the repo like CLAUDE.md, so the whole team gets the same behaviour.'],
 vs:['"Always run Prettier" in CLAUDE.md.','A PostToolUse hook in .claude/settings.json.'],
 rule:'"Must happen every time" in Claude Code → a hook, not an instruction.',
 code:{lang:'json',src:'{"hooks": {"PostToolUse": [{"matcher": "Edit|Write",\n  "hooks": [{"type": "command",\n    "command": "jq -r .tool_input.file_path | xargs npx prettier --write"}]}]}}'}},
{id:'window',t:'Sliding windows and tool definitions',ts:['5.1'],
 idea:'Context holds more than the conversation: tool definitions use it on every request, and a sliding window keeps history bounded only if key facts live outside it.',
 pts:['A <b>sliding window</b> keeps the last N turns (or retrieved results) verbatim and drops older ones, so context stays bounded.','Facts that must survive (ids, amounts, decisions) go in a pinned block outside the window, sent every request.','<b>Tool definitions</b> (names, descriptions, schemas) take up context. Many connected MCP servers leave less room for the work; disable the ones a task doesn’t need, for example in <code>/mcp</code>.'],
 vs:['Make the window bigger, or keep every MCP server connected.','A bounded window plus pinned facts, and only the tools the task needs.'],
 rule:'Context = system prompt + tool definitions + history + results. Trim all four.'},
{id:'ctx',t:'Context in long Claude Code sessions',ts:['5.4'],
 idea:'Long sessions fill up with stale output and lose earlier decisions; compact the context and keep notes in files.',
 pts:['<b>/compact</b> condenses the conversation when old output is crowding it.','Record key decisions and findings in a <b>scratchpad</b> notes file, and refer back to it.','Delegate verbose discovery to subagents and keep their summaries.'],
 vs:['Raise max_tokens, or ask Claude to remember.','/compact, plus a decisions file.'],
 rule:'max_tokens limits the reply length; it never adds memory.'}
],
3:[
{id:'coord',t:'The coordinator: decomposition and routing',ts:['1.2','1.6'],
 idea:'A hub-and-spoke coordinator decides which subagents to use, splits the work and routes every message, so coverage and errors stay visible.',
 pts:['All subagent communication goes <b>through the coordinator</b>, for observability and consistent error handling.','Pick subagents to suit the query; a quick fact does not need the full five-agent pipeline.','Give each subagent a <b>distinct</b> subtopic or source type, to avoid duplicate work.','Decomposition that is <b>too narrow</b> (visual arts only, for "creative industries") gives incomplete reports even when every subagent does its job.','<b>Iterative refinement:</b> evaluate the draft for gaps, re-delegate targeted queries, re-synthesise.','Fixed pipelines suit predictable work; open-ended investigations need <b>dynamic</b> decomposition.'],
 vs:['Blame the search agent for missing topics.','Look at what the coordinator assigned.'],
 rule:'Subagents all succeeded but coverage is poor → the coordinator’s decomposition.'},
{id:'spawn',t:'Spawning subagents and passing context',ts:['1.3'],
 idea:'Subagents start with a fresh, empty context: they only know what the coordinator puts in their task.',
 pts:['The coordinator’s allowedTools must include the subagent tool (<b>Task</b> in the guide; <b>Agent</b> in newer SDKs).','Pass prior findings <b>in the prompt</b>, for example search and analysis results for the synthesis agent.','Use structured data that separates content from metadata (URL, document, page), so attribution survives.','<b>Parallel:</b> emit several subagent calls in <b>one</b> coordinator response, not one per turn.','Give subagents goals and quality criteria, not step-by-step procedures.','<b>fork_session</b> creates independent branches from a shared baseline, for comparing approaches.'],
 vs:['Assume the subagent can see the user’s request.','Put the scope, date range and findings into the task.'],
 rule:'If a subagent "ignored" something, check whether it was ever given it.',
 code:{lang:'py',src:'options = ClaudeAgentOptions(\n    allowed_tools=["Agent", "Read"],   # "Task" in older SDKs\n    agents={"web_search": AgentDefinition(\n        description="Searches the web for ONE sub-question.",\n        prompt="Return findings with source URLs and dates.",\n        tools=["WebSearch", "WebFetch"])})'}},
{id:'tools',t:'Tools for each agent',ts:['2.1','2.3'],
 idea:'Each agent gets a few clearly described tools that fit its role. Overlap and over-provisioning cause misuse.',
 pts:['Near-identical tools (analyze_content vs analyze_document) get misrouted: rename and redescribe them, for example extract_web_results.','Split a vague generic tool into purpose-specific ones: extract_data_points, summarize_content, verify_claim_against_source.','A synthesis agent with web search wanders off-topic: restrict its tools.','Replace open tools with constrained ones: load_document, which validates URLs, instead of fetch_url.','For a frequent simple need, a <b>scoped</b> cross-role tool (verify_fact) beats full access or extra round trips.'],
 vs:['Give every agent every tool, for flexibility.','The minimum tools per role, plus narrow scoped helpers.'],
 rule:'Least privilege: only the tools the role needs.'},
{id:'errors',t:'Failures and partial results',ts:['2.2','5.3'],
 idea:'Handle transient failures locally, and report everything else to the coordinator with enough context to decide what to do next.',
 pts:['Retry transient blips <b>inside</b> the subagent; propagate only what it cannot resolve.','Report: failure type, what was attempted (the query), partial results and possible alternatives.','"Zero results" is a valid answer; a timeout is an access failure. Report them differently.','Anti-patterns: returning empty-as-success, and killing the whole workflow over one failure.','Final reports carry <b>coverage notes</b> showing which areas are well supported and which have gaps.'],
 vs:['A generic "search unavailable" after retries.','Structured error context with partial results.'],
 rule:'Give the coordinator facts to decide with, not a shrug.'},
{id:'ctx',t:'Context budgets across agents',ts:['5.1','5.4'],
 idea:'Downstream agents have limited context, so upstream agents send compact, structured findings, and inputs are ordered with that in mind.',
 pts:['<b>Lost in the middle:</b> put a key-findings summary first and use clear section headers.','Upstream agents return key facts, citations and relevance, not long prose or reasoning chains.','Include dates, source locations and methodology with each finding.','Between phases, summarise and inject the essentials into the next subagents.','<b>Crash recovery:</b> each agent writes its state to a known location; the coordinator reloads a manifest on resume.'],
 vs:['A bigger context window.','Structured, summarised inputs, ordered with the key points first.'],
 rule:'Long inputs: summary first, headers throughout.'},
{id:'prov',t:'Provenance, conflicts and dates',ts:['5.6'],
 idea:'Every claim keeps its source, from the first finding to the final report; conflicts are shown, never silently resolved.',
 pts:['<b>Claim–source mappings</b> (URL or document, excerpt) that every step preserves and merges.','Two credible sources disagree: show both values with their sources and mark the point as contested.','Require <b>publication or collection dates</b>, so time differences are not read as contradictions.','Separate well-established findings from contested ones.','Present each content type well: financial data as tables, news as prose, technical findings as lists.'],
 vs:['Pick the newer figure, or average the two.','Report both, attributed, and flag the conflict.'],
 rule:'Never average or quietly pick between conflicting sources.'}
],
4:[
{id:'builtin',t:'Choosing the right built-in tool',ts:['2.5'],
 idea:'Grep searches file contents, Glob matches file names, Read and Write handle whole files, and Edit changes a unique piece of text.',
 pts:['"Who calls X?" or "where is this error message?" → <b>Grep</b>.','"All **/*.test.tsx files" → <b>Glob</b>.','A one-line change with a unique anchor → <b>Edit</b>. Anchor not unique → <b>Read</b> the file, then <b>Write</b> it.','Explore incrementally: Grep for the entry point, then Read and follow imports. Do not read everything up front.','Re-exported under other names: find every exported alias, then Grep for each one.','Bulk rename: Grep, Edit each, then Grep again to verify.'],
 vs:['Read every file first, to understand the codebase.','Grep for the entry point, then follow the imports.'],
 rule:'Contents → Grep. Names → Glob. Edit fails → Read + Write.'},
{id:'mcp',t:'MCP servers in developer tooling',ts:['2.4','2.1','2.2'],
 idea:'Share team servers through the project config, keep personal ones in user scope, and make MCP tools descriptive enough to be chosen.',
 pts:['<b>Project</b> .mcp.json (committed) for team servers; <b>user</b> ~/.claude.json for personal or experimental ones.','Secrets through <code>${ENV_VAR}</code> expansion; each person sets their own variable.','All configured servers are available at the same time.','If the agent prefers Grep over a better MCP tool, improve the MCP tool’s name and description.','Use existing community servers (Jira, GitHub) and build custom ones only for team-specific workflows.','Resources (such as a database schema) prevent exploratory calls. Auth failures must not look like "no results".'],
 vs:['Commit the token into .mcp.json so CI works.','"${GITHUB_TOKEN}" in .mcp.json, set per person.'],
 rule:'Shared → project scope. Secret → environment variable. Standard integration → existing server.',
 code:{lang:'json',src:'{"mcpServers": {"github": {\n  "command": "github-mcp",\n  "env": {"GITHUB_TOKEN": "${GITHUB_TOKEN}"}}}}'}},
{id:'agent',t:'Designing the productivity agent',ts:['1.1','1.6','2.3','3.2'],
 idea:'A good dev-tools agent stops on stop_reason, breaks open-ended work into an adaptive plan, scopes tools per role, and packages repeated tasks as skills.',
 pts:['Stop on <code>stop_reason</code>; keep a generous iteration cap only as a safety net.','"Add comprehensive tests to legacy code": map the structure, find the high-impact areas, then follow a prioritised plan that adapts as you go.','A docs-writer subagent does not need Bash: remove tools outside the role.','Repeated boilerplate → a project skill with argument-hint and allowed-tools.'],
 vs:['A 25-iteration cap as the stop condition.','stop_reason first, cap as a backstop.'],
 rule:'Open-ended task → explore, prioritise, adapt.'},
{id:'sessions',t:'Resume, fork or start fresh',ts:['1.7'],
 idea:'Sessions can be resumed, forked or restarted. Choose by how much of the old context is still true.',
 pts:['<code>claude --resume auth-audit</code> continues a named session.','Files changed since? Tell the resumed session <b>which</b> files, for targeted re-analysis.','Most old tool results stale after a big merge → a <b>new session</b> with a structured summary.','Compare two approaches from one analysis → <b>fork_session</b> (independent branches).'],
 vs:['Resume and hope it notices the changes.','Resume and name the changed files, or start fresh with a summary.'],
 rule:'Mostly valid → resume. Mostly stale → fresh session with a summary. Comparing → fork.'},
{id:'ctx',t:'Staying accurate in long explorations',ts:['5.4'],
 idea:'After hours of exploration, answers drift towards "typical patterns". Persist findings and delegate the noisy parts.',
 pts:['<b>Scratchpad files</b> of key findings that the agent refers back to.','<b>Subagents</b> for specific questions ("trace the refund flow"); keep only their summaries.','<b>/compact</b> when verbose discovery output fills the context.','<b>Manifests</b> of agent state for crash recovery.'],
 vs:['Read everything into the main agent.','Delegate, summarise and write findings down.'],
 rule:'Generic answers after a long session = context degradation.'}
],
5:[
{id:'cli',t:'Claude Code in the pipeline',ts:['3.6'],
 idea:'CI runs Claude Code non-interactively with machine-readable output, and gives it project context through the repo.',
 pts:['<code>-p</code> (print mode) runs without waiting for input; without it the job hangs.','<code>--output-format json</code> with <code>--json-schema</code> gives parseable findings (file, line, severity) for inline comments.','The <b>project</b> CLAUDE.md is what CI reads: testing standards, fixtures, review criteria. A developer’s ~/.claude file is not there.','Re-runs: pass the earlier findings and report only new or still-open issues.','Test generation: include the existing tests, to avoid duplicates.','Review with an <b>independent</b> session, not the one that wrote the code.','Bound unattended runs: <code>--max-turns</code> caps agentic turns and <code>--max-budget-usd</code> stops the run once estimated spend reaches the cap (print mode; leave headroom).','<code>--append-system-prompt</code> adds to the default system prompt; <code>--system-prompt</code> replaces all of it.','<b>REVIEW.md</b> at the repo root holds review-only instructions (what to flag, severity, what to skip). CLAUDE.md is read for every task. Reviews read REVIEW.md from the base branch, not from the PR.'],
 vs:['CLAUDE_HEADLESS=true, or --batch.','claude -p "…" --output-format json --json-schema schema.json'],
 rule:'CI = -p, JSON output, project CLAUDE.md.',
 code:{lang:'sh',src:'claude -p "$(cat .github/review-prompt.md)" \\\n  --output-format json \\\n  --json-schema "$(cat .github/review-schema.json)"'}},
{id:'criteria',t:'Explicit criteria and fewer false positives',ts:['4.1'],
 idea:'Precision comes from specific categorical criteria. "Be conservative" or confidence thresholds do not improve it.',
 pts:['Say what to report (bugs, security) and what to skip (minor style, accepted local patterns).','Make criteria testable: "flag a comment only when its claim contradicts the code".','Define each severity level with explicit criteria and a code example.','One noisy category erodes trust in all of them: turn it off temporarily while you fix its criteria.'],
 vs:['"Only report high-confidence findings."','A list of categories to report, and categories to skip.'],
 rule:'Vague adjectives never fix precision.'},
{id:'fewshot',t:'Few-shot examples for reviews and tests',ts:['4.2'],
 idea:'Examples are the most reliable way to get a consistent format and judgement on ambiguous cases.',
 pts:['Show the exact output format: location, issue, severity, suggested fix.','2–4 examples of ambiguous cases, each explaining why one decision was chosen.','Contrast an acceptable pattern with a genuine issue, so the model generalises without hard-coding.','For test generation, show what a branch-level coverage gap looks like and the test that covers it.'],
 vs:['A longer prose description of the format.','Two or three worked examples.'],
 rule:'Inconsistent format or judgement → few-shot.'},
{id:'passes',t:'Independent and multi-pass review',ts:['4.6','1.6','5.1'],
 idea:'Reviews are sharper when split into focused passes and run by an instance that did not write the code.',
 pts:['<b>Self-review is weak:</b> the generating session keeps its reasoning and rarely questions itself. Use a fresh instance.','Large PRs: per-file passes for local issues, plus a cross-file integration pass.','Predictable reviews suit <b>prompt chaining</b> (security → performance → style).','Huge diffs: start with a summary of the changed files and give each file a header (lost in the middle).','A self-reported confidence per finding can route reviewer attention.'],
 vs:['Ask the same session to double-check.','A second, independent instance.'],
 rule:'Reviewer ≠ author, and many files → many focused passes.'},
{id:'batch',t:'Batches or synchronous calls',ts:['4.5'],
 idea:'The Message Batches API halves the cost but can take up to 24 hours, with no latency guarantee.',
 pts:['<b>Batch:</b> nightly test generation, weekly audits, overnight reports. <b>Synchronous:</b> blocking pre-merge checks.','Correlate results with <code>custom_id</code> (an id you map to each file; only letters, digits, - and _, up to 64 characters), never by order.','SLA arithmetic: 30h promised − 24h maximum processing = 6h slack, so submit roughly every 4 hours.','Batches cannot run multi-turn tool calls inside one request.','Refine the prompt on a sample before batching at scale.'],
 vs:['Move the pre-merge check to batches to save money.','Batch only the latency-tolerant jobs.'],
 rule:'Someone waiting for the result → not a batch.'},
{id:'struct',t:'Structured findings and feedback data',ts:['4.3','4.4'],
 idea:'Get findings in a guaranteed shape, validate what the schema cannot check, and record data that explains dismissals.',
 pts:['Calling the API directly: define a tool whose input schema is the finding format, and read the tool_use input.','Schema-valid does not mean correct: check line numbers against the diff, and retry with the specific errors.','Add a <b>detected_pattern</b> field, so dismissed findings can be analysed by pattern.'],
 vs:['Ask for JSON in the prompt.','Schema-enforced output plus semantic validation.'],
 rule:'The schema fixes the shape; validation fixes the meaning.'}
],
6:[
{id:'schema',t:'Schema design and tool_choice',ts:['4.3'],
 idea:'Tool use with a JSON schema guarantees valid, well-formed output. Schema design decides whether the model is pushed to invent values.',
 pts:['Define an extraction tool whose input schema is your record, and read the <code>tool_use</code> input.','<b>Required</b> only for fields that are always present (invoice number); <b>nullable</b> for fields that may be absent (PO number).','Enums with <b>"other" + a detail field</b> for growing categories, and <b>"unclear"</b> for ambiguous values.','<b>tool_choice:</b> "auto" may reply in text; "any" guarantees a tool call when there are several schemas; a forced tool runs a specific step first.','Put format normalisation rules (dates as ISO 8601) in the prompt alongside the schema.','A strict schema removes syntax errors and wrong types, <b>not</b> semantic errors such as totals that do not add up.'],
 vs:['Make every field required so nothing is missing.','Nullable fields wherever the source may lack the data.'],
 rule:'Required field + missing data = invented data.',
 code:{lang:'py',src:'class Invoice(BaseModel):\n    invoice_number: str             # always present\n    po_number: str | None = None    # often absent\n    category: Literal["goods", "services", "other"]\n    category_detail: str | None = None'}},
{id:'validate',t:'Validation, retries and their limits',ts:['4.4'],
 idea:'Validate meaning in code, retry with the specific errors, and know when a retry cannot help.',
 pts:['A retry request includes the <b>original document</b>, the <b>failed extraction</b> and the <b>specific errors</b>.','Retries fix format and structure errors ("March 4" → ISO date).','Retries cannot find information that is not in the document; make the field nullable or supply the missing source.','Extract calculated_total alongside stated_total; set <b>conflict_detected</b> when the source contradicts itself, and keep both values.','After a couple of failed retries, route to a human instead of looping.'],
 vs:['Keep retrying with stronger wording.','Retry with feedback, then escalate.'],
 rule:'Missing from the source → no retry will find it.'},
{id:'fewshot',t:'Few-shot examples for messy documents',ts:['4.2'],
 idea:'Examples teach the model to find fields in unfamiliar layouts and to record vague values faithfully.',
 pts:['Show extraction from varied layouts (tables, prose, inline) to fix nulls on fields that are actually present.','Show how to record informal values ("about 3 feet") without inventing precision.','Few-shot examples reduce hallucination in extraction.'],
 vs:['Make the field optional to silence the nulls.','Examples covering the layouts that fail.'],
 rule:'Fails on unfamiliar layouts → examples of those layouts.'},
{id:'batch',t:'Batch processing at volume',ts:['4.5'],
 idea:'Batches suit large, latency-tolerant extraction jobs; plan them around custom_id, failures and deadlines.',
 pts:['<code>custom_id</code> = the document’s own id, so results and failures map back to the source.','Resubmit <b>only</b> the failed requests, with a fix (for example chunking oversized documents).','Refine the prompt on a representative sample before submitting 50,000 documents.','Up to 24 hours with no guarantee: a 14-hour deadline needs synchronous calls.','No multi-turn tool calls inside a batch request.'],
 vs:['Resubmit the whole batch after failures.','Resubmit the failed custom_ids, with a fix.'],
 rule:'Deadline shorter than 24h → do not rely on batches.'},
{id:'review',t:'Human review and confidence calibration',ts:['5.5'],
 idea:'High overall accuracy can hide weak segments. Measure by segment, keep sampling, and calibrate confidence before cutting human review.',
 pts:['Check accuracy by <b>document type and field</b>, not just overall (97% can hide one bad field).','Keep <b>stratified random sampling</b> of high-confidence extractions, to catch new error patterns.','Calibrate field-level confidence against a <b>labelled validation set</b> before routing on it.','Send conflicting or low-confidence documents to reviewers first; reviewer time is scarce.'],
 vs:['97% overall, so stop reviewing.','Per-segment accuracy plus ongoing sampling.'],
 rule:'Aggregate accuracy is not segment accuracy.'},
{id:'long',t:'Long documents',ts:['5.1'],
 idea:'Very long inputs lose detail in the middle; extract section by section and merge.',
 pts:['Chunk by section, extract each, then merge, annotating conflicts between sections.','A key summary first and clear section headers help on long inputs.','max_tokens limits the output, not the model’s attention.'],
 vs:['One giant request with a stronger instruction.','Section-by-section extraction, then merge.'],
 rule:'Middle sections missed → chunk the document.'}
]};

const LAB={1:['gates','tools','escalate','errors','context','loop'],2:['claudemd','rules','plan','settings','ctx','iterate'],3:['spawn','spawn','coord','errors','prov','tools'],4:['builtin','mcp','mcp','builtin','agent','builtin'],5:['cli','cli','criteria','passes','passes','cli'],6:['schema','schema','validate','validate','batch','review']};
const DCOL={1:'--d1',2:'--d2',3:'--d3',4:'--d4',5:'--d5'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hlc=(lang,src)=>esc(src).replace(/(#[^\n]*)/g,'<span style="color:#6b8078;font-style:italic">$1</span>');

// usage counts: filled in from whichever question banks are loaded on the page
function usage(n,c){
 let p=0,m=0;
 (window.PS||[]).forEach(s=>{if(s.n==n)s.qs.forEach(q=>{if(c.ts.includes(q[0]))p++})});
 ((window.MOCK&&window.MOCK.q[n])||[]).forEach(q=>{if(c.ts.includes(q[0]))m++});
 return {p,m};
}
function cardHTML(n,c,opts={}){
 const d=/^\d/.test(c.ts[0])?+c.ts[0][0]:3;
 const u=usage(n,c);
 const uses=[u.p?`${u.p} practice`:'',u.m?`${u.m} mock`:''].filter(Boolean).join(' and ')+((u.p+u.m)===1?' question':' questions');
 return `<article class="ccard" id="c-${n}-${c.id}" style="--cc:var(${DCOL[d]})">
  <div class="cc-head"><h3>${esc(c.t)}</h3><span class="cc-ts">${c.ts.filter(t=>!t.endsWith('x')).map(t=>`<span title="Exam guide task statement ${t}">${t}</span>`).join('')}</span></div>
  <p class="cc-idea">${esc(c.idea)}</p>
  <div class="cc-vs"><div class="cc-bad"><b>Tempting</b>${esc(c.vs[0])}</div><div class="cc-good"><b>Architect</b>${esc(c.vs[1])}</div></div>
  <p class="cc-rule"><b>Rule of thumb</b> ${esc(c.rule)}</p>
  <details ${opts.open?'open':''}><summary>The details</summary><ul>${c.pts.map(x=>`<li>${x}</li>`).join('')}</ul>${c.code?`<pre class="cc-code">${hlc(c.code.lang,c.code.src)}</pre>`:''}</details>
  ${(u.p+u.m)?`<div class="cc-foot">Tested by ${uses}${opts.practise?` · <a href="practice.html#${n}A">practise</a>`:''}</div>`:''}
 </article>`;
}
const CSS=`.cgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:14px;margin-top:14px}
@media(max-width:420px){.cgrid{grid-template-columns:1fr}}
.ccard{background:var(--card);color:var(--ink);border:1px solid var(--line);border-top:5px solid var(--cc);border-radius:14px;padding:16px 16px 12px;display:flex;flex-direction:column;gap:10px;scroll-margin-top:90px}
.ccard.flash{box-shadow:0 0 0 3px var(--coral)}
.cc-head{display:flex;gap:10px;justify-content:space-between;align-items:flex-start}
.cc-head h3{font:700 18px/1.2 "Inter Tight",Inter,sans-serif;margin:0}
.cc-ts{display:flex;gap:4px;flex:none}.cc-ts span{font:600 11.5px Inter,sans-serif;padding:2px 7px;border-radius:999px;background:color-mix(in srgb,var(--cc) 16%,transparent);color:var(--ink)}
.cc-idea{margin:0;font-size:15.5px;font-weight:500}
.cc-vs{display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:14px;line-height:1.45}
.cc-vs>div{border-radius:10px;padding:8px 10px}.cc-vs b{display:block;font:700 11.5px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;margin-bottom:2px}
.cc-bad{background:color-mix(in srgb,var(--bad) 9%,transparent)}.cc-bad b{color:var(--bad)}
.cc-good{background:color-mix(in srgb,var(--ok) 10%,transparent)}.cc-good b{color:var(--ok)}
.cc-rule{margin:0;font-size:14.5px;border-left:3px solid var(--cc);padding-left:10px}.cc-rule b{font-weight:700;margin-right:4px}
.ccard details summary{cursor:pointer;font:600 14px Inter,sans-serif;color:var(--mute);min-height:28px}
.ccard details ul{margin:6px 0 8px;padding-left:18px;font-size:14.5px;line-height:1.5}.ccard details li{margin-bottom:5px}
.ccard code{font:12.5px ui-monospace,Menlo,monospace;background:var(--panel);padding:1px 4px;border-radius:4px}
.cc-code{margin:6px 0 4px;padding:10px 12px;border-radius:10px;background:var(--panel);color:var(--ink);border:1px solid var(--line);font:12.5px/1.55 ui-monospace,Menlo,monospace;overflow-x:auto;white-space:pre}
.cc-foot{font-size:13px;color:var(--mute);margin-top:auto}
.cchip{font:600 13px Inter,sans-serif;border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:999px;padding:4px 11px;cursor:pointer;min-height:32px}
.cchip:hover{border-color:var(--ok)}
dialog.cdlg{border:0;border-radius:16px;padding:0;max-width:560px;width:calc(100% - 28px);background:transparent}
dialog.cdlg::backdrop{background:rgba(0,20,16,.55)}
dialog.cdlg .ccard{box-shadow:0 20px 60px rgba(0,0,0,.3)}
dialog.cdlg .cclose{align-self:flex-end;font:600 14px Inter,sans-serif;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:10px;min-height:38px;padding:0 14px;cursor:pointer}`;
let styled=false;
function style(){if(styled)return;styled=true;const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s)}

window.Concepts={
 cards:C,
 forQuestion(n,ts){return (C[n]||[]).find(c=>c.ts.includes(ts))},
 render(el,n,opts={}){style();el.innerHTML=`<div class="cgrid">${(C[n]||[]).map(c=>cardHTML(n,c,opts)).join('')}</div>`},
 lab:LAB,
 labChip(n,i){const id=(LAB[n]||[])[i],c=(C[n]||[]).find(x=>x.id===id);return c?`<button class="cchip" data-concept="${n}:${c.id}">Core concept: ${esc(c.t)}</button>`:''},
 chip(n,ts){const c=this.forQuestion(n,ts);return c?`<button class="cchip" data-concept="${n}:${c.id}">Core concept: ${esc(c.t)}</button>`:''},
 /* open a card in a dialog (used from question chips) */
 open(key){style();const [n,id]=key.split(':');const c=(C[n]||[]).find(x=>x.id===id);if(!c)return;
  let d=document.getElementById('cdlg');if(!d){d=document.createElement('dialog');d.id='cdlg';d.className='cdlg';document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.cclose'))d.close()})}
  d.innerHTML=cardHTML(n,c,{open:true}).replace('</article>','<button class="cclose">Close</button></article>');d.showModal()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-concept]');if(b){e.preventDefault();Concepts.open(b.dataset.concept)}});
})();
