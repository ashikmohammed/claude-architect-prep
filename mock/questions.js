/* Mock exam bank: 15 original questions per scenario (90 in total), used only by mock.html.
   Each sitting draws 4 scenarios at random, as the real exam does, giving 60 questions.
   Every question is written for this project and mapped to a task statement in Anthropic's
   "Claude Certified Architect – Foundations Exam Guide" (v1.0, July 2026). None is copied.
   Format: [taskStatement, stem, [[option, why], ...], k]; the first k options are correct. */
window.MOCK = {
intro:{
1:'You are building a customer support resolution agent with the Claude Agent SDK. It handles returns, billing disputes and account issues through MCP tools (get_customer, lookup_order, process_refund, escalate_to_human). The goal is 80%+ first-contact resolution while escalating the right cases.',
2:'Your team uses Claude Code for code generation, refactoring, debugging and documentation. You are setting up CLAUDE.md files, slash commands and skills, and deciding when to use plan mode versus direct execution.',
3:'You are building a multi-agent research system with the Claude Agent SDK. A coordinator delegates to subagents that search the web, analyse documents, synthesise findings and write reports. The output is a comprehensive, cited report.',
4:'You are building developer productivity tools with the Claude Agent SDK. The agent helps engineers explore unfamiliar codebases, understand legacy systems, generate boilerplate and automate repetitive tasks, using the built-in tools (Read, Write, Edit, Bash, Grep, Glob) and MCP servers.',
5:'You are integrating Claude Code into a CI/CD pipeline. It reviews pull requests, generates test cases and posts feedback. Feedback must be actionable, with few false positives.',
6:'You are building a structured data extraction system. It extracts information from unstructured documents, validates the output against JSON schemas, handles edge cases and feeds downstream systems.'
},
q:{
1:[
['1.1','Your agent runs lookup_order and sends the next request with just a user message containing the tool_result. The API rejects it. What must the next request include?',[
 ['The full history, including the assistant message with the tool_use block, followed by a user message with the matching tool_result.','Tool results must follow the tool_use they answer, inside the full conversation.'],
 ['Only the tool_result, to save tokens.','The model needs the turn that asked for the tool.'],
 ['The tool_result inside the system prompt.','Tool results belong in the conversation, not the system prompt.'],
 ['A new conversation with the result summarised.','Loses context and the tool_use pairing.']]],
['1.1','A team hard-codes the sequence get_customer → lookup_order → process_refund for every request. Billing questions now trigger pointless refund attempts. What is the better design?',[
 ['Let the model choose tools from context, and enforce only the orderings that matter (such as verification before refunds) in code.','Model-driven decisions with programmatic gates where compliance is required.'],
 ['Add more fixed sequences, one per request type.','A growing decision tree that still misses new cases.'],
 ['Remove process_refund from the agent.','Breaks the refund use case.'],
 ['Tell the model to skip steps that do not apply.','Conflicts with the hard-coded sequence.']]],
['1.4','You add a rule: no lookup_order or process_refund until a customer is verified. Where should "verified" be tracked so the rule cannot be bypassed?',[
 ['In session state set when get_customer returns a verified id, and checked by a PreToolUse hook on the gated tools.','Code owns the state and the check.'],
 ['In the system prompt, as "remember whether the customer is verified".','The model can forget or be talked out of it.'],
 ['In a field the model fills in on each tool call.','The model could simply set it.'],
 ['In the customer’s own message.','Customers can claim anything.']]],
['1.4','A $1,200 refund gets through your $500-per-call hook as three $400 refunds on the same order. What should the hook check?',[
 ['The cumulative amount refunded per order or case, not just the single call.','Closes the split-transaction loophole.'],
 ['That no two refunds happen within a minute.','Timing is not the rule.'],
 ['That refund amounts are not multiples of 100.','Arbitrary, easily bypassed.'],
 ['The prompt, asking the agent not to split refunds.','Prompt rules are probabilistic.']]],
['1.5','lookup_order returns status as a number (3), while the agent’s policies talk about "shipped" and "delivered". The agent misreads statuses. What is the cleanest fix?',[
 ['A PostToolUse hook that maps status codes to their names before the model sees them.','Normalises data deterministically.'],
 ['A table of status codes in the system prompt.','The model must still translate correctly every time.'],
 ['Ask the model to call a second tool to decode the status.','Extra calls for something code can do.'],
 ['Let the agent ask the customer what the status means.','Customers do not know internal codes.']]],
['2.1','The system prompt says "Always check the customer account first." Now the agent calls get_customer even for "What is your returns policy?". What should you review?',[
 ['The system prompt’s keyword-sensitive wording, which is overriding good tool descriptions.','Broad instructions can create unintended tool associations.'],
 ['The get_customer implementation.','The tool works; it is being chosen wrongly.'],
 ['The model’s temperature.','Not the cause of a systematic pattern.'],
 ['The number of tools.','Four tools is already small.']]],
['2.2','process_refund rejects a negative amount the model passed by mistake. What should the error say?',[
 ['A validation error describing what was wrong with the input, so the model can correct it and retry.','Validation errors are fixable by changing the input.'],
 ['A transient error so the agent retries the same call.','Retrying identical input fails again.'],
 ['A permission error.','Wrong category; misleads recovery.'],
 ['Nothing; silently use the absolute value.','Changes a financial action without anyone knowing.']]],
['2.2','process_refund fails because the agent’s service account lacks permission for refunds in one region. How should the tool report it?',[
 ['As a permission error, not retryable, so the agent escalates instead of retrying.','Retrying cannot grant permission.'],
 ['As a transient error, retryable.','Causes pointless retries.'],
 ['As "Operation failed".','The agent cannot choose a recovery.'],
 ['As a success with amount 0.','Hides the failure.']]],
['2.3','Every new conversation must start with get_customer before anything else. How can you guarantee that first call?',[
 ['Force it with tool_choice {"type": "tool", "name": "get_customer"} on the first turn, then return to "auto".','Forced selection guarantees the first call; later turns stay flexible.'],
 ['Set tool_choice to "any" for the whole conversation.','Forces some tool every turn, not this one first.'],
 ['List get_customer first in the tools array.','Order does not force selection.'],
 ['Ask the customer to provide their account first.','Does not make the agent call the tool.']]],
['5.1','To save tokens, a developer sends only the latest customer message with each request. The agent keeps asking for details already given. What is wrong?',[
 ['Each request must include the conversation history; the API keeps no memory between calls.','Coherence requires the history in every request.'],
 ['The model needs a larger context window.','The context is not full; it is empty.'],
 ['The system prompt is too short.','The missing piece is history.'],
 ['Temperature is too high.','Unrelated to forgetting.']]],
['5.1','A customer raises three separate orders in one long session, and the agent starts mixing up their amounts. What design helps most?',[
 ['Keep a structured issue layer (order id, amount, status per issue) outside the summarised history, included in each prompt.','Keeps per-issue facts exact and separate.'],
 ['Handle one order per session.','Makes the customer start over.'],
 ['Summarise the conversation more often.','Summaries blur numbers further.'],
 ['Ask the model to be careful with numbers.','A request, not a structure.']]],
['5.2','After six turns the agent is still asking clarifying questions and cannot find the account under any identifier the customer gives. What should it do?',[
 ['Escalate: it cannot make meaningful progress.','Inability to progress is an escalation trigger.'],
 ['Keep asking for different identifiers.','Wastes the customer’s time.'],
 ['Guess the most likely account.','Risks acting on the wrong account.'],
 ['End the conversation politely.','Leaves the issue unresolved.']]],
['2.4','You add a new tool to the support MCP server while the agent is running. The server does not send list_changed notifications, and the agent never uses the new tool. Why?',[
 ['Tools are discovered when the client connects to the server; without a list_changed notification the agent must reconnect to see it.','Discovery happens at connection time. A server that sends notifications/tools/list_changed lets the client refresh its tool list without reconnecting.'],
 ['MCP servers can only have four tools.','No such limit.'],
 ['New tools need a system prompt mention to be callable.','Discovery, not mention, makes it available.'],
 ['The tool needs to be added to .mcp.json separately.','The server, not the config, lists its tools.']]],
['5.2','Which TWO are appropriate reasons for the agent to escalate to a human?',[
 ['The customer explicitly asks for a human.','Honour it immediately.'],
 ['Policy does not cover what the customer is asking for.','A policy gap needs a human decision.'],
 ['The customer’s message contains negative words.','Sentiment does not measure complexity.'],
 ['The conversation has passed ten turns.','Length alone is not a trigger.']],2],
['1.5','Which TWO jobs suit a PostToolUse hook?',[
 ['Converting timestamps from several tools into one format.','Normalising results before the model reads them.'],
 ['Trimming a 40-field order record to the relevant fields.','Shrinking results before they reach the context.'],
 ['Blocking refunds above $500.','That is interception before the call: PreToolUse.'],
 ['Making replies sound friendlier.','Style guidance belongs in the prompt.']],2]
],
2:[
['3.1','The legacy/ folder uses older conventions that apply only inside that folder. Where should those conventions go?',[
 ['A CLAUDE.md inside legacy/.','Directory-level files suit rules confined to one directory.'],
 ['The root CLAUDE.md.','Loads legacy rules for all code.'],
 ['A rules file matching **/*','Applies everywhere.'],
 ['Each developer’s ~/.claude/CLAUDE.md.','Not shared, and not folder-specific.']]],
['3.2','You want a personal /scratch command for quick experiments that teammates should not see. Where do you create it?',[
 ['~/.claude/commands/','User-scoped commands are personal.'],
 ['.claude/commands/ in the repo','Shared with the whole team via git.'],
 ['The project CLAUDE.md','Not a command definition.'],
 ['.mcp.json','MCP configuration, not commands.']]],
['3.2','A detailed security checklist is only needed when reviewing auth code. Where should it live?',[
 ['In a skill the reviewer invokes when needed.','On-demand knowledge for a specific task.'],
 ['In the root CLAUDE.md.','Loaded into every session, mostly irrelevant.'],
 ['In ~/.claude/CLAUDE.md.','Personal, not shared.'],
 ['In a comment at the top of each auth file.','Not a Claude Code mechanism.']]],
['3.3','API handler conventions should load whenever Claude edits files under src/api/. What do you create?',[
 ['A .claude/rules/ file with paths: ["src/api/**/*"].','Loads only for matching files.'],
 ['A skill named /api.','Needs manual invocation.'],
 ['A section in the root CLAUDE.md.','Always loaded, for every file.'],
 ['A README in src/api/.','Not read as configuration.']]],
['3.3','Database migration folders exist inside eight different services. One set of migration rules must apply to all of them. What is the most maintainable approach?',[
 ['One rules file with paths: ["**/migrations/**/*"].','Glob rules cover files spread across directories.'],
 ['Eight copies of a CLAUDE.md, one per migrations folder.','Duplicated and drifts.'],
 ['The root CLAUDE.md.','Loaded even when not editing migrations.'],
 ['A skill to run before editing migrations.','Depends on remembering to run it.']]],
['3.4','You must migrate a logging library used in 60 files. What workflow fits?',[
 ['Plan mode to explore usages and agree an approach, then direct execution to apply it.','Plan the migration, then execute the plan.'],
 ['Direct execution file by file from the start.','Risks inconsistent changes and rework.'],
 ['Plan mode for the entire migration, including edits.','Plan mode is for exploring and designing, not making the edits.'],
 ['One huge prompt describing every change.','Assumes you know every usage without looking.']]],
['3.4','You must choose between an event queue and scheduled polling for a new integration, which need different infrastructure. How do you start?',[
 ['Plan mode, to compare the approaches against the codebase before committing.','Multiple valid approaches with architectural impact.'],
 ['Direct execution with the queue, since it is more modern.','Decides before understanding constraints.'],
 ['Implement both and keep the better one.','Expensive rework.'],
 ['Ask Claude to pick and implement in one step.','Skips the design discussion.']]],
['3.5','A generated migration script crashes on rows where the email is null. How do you get a reliable fix?',[
 ['Give a specific test case: an example input row with a null email and the expected output.','Concrete examples pin down edge-case behaviour.'],
 ['Say "handle nulls properly".','Vague; may handle them the wrong way.'],
 ['Regenerate the whole script.','May reintroduce the same issue.'],
 ['Wrap the script in try/except.','Hides the problem.']]],
['3.5','You notice three unrelated problems: a typo in a log message, an unused import and a slow query. How should you give feedback?',[
 ['Fix them one at a time; they are independent.','Sequential iteration suits independent problems.'],
 ['Describe all three in one combined message.','Fine for interacting problems; unnecessary here.'],
 ['Ignore the small ones.','They still need fixing.'],
 ['Restart the session for each.','Loses useful context.']]],
['5.4','Midway through a long refactor, the context is filling with old test output and file listings you no longer need. What do you do?',[
 ['Run /compact to condense the conversation and continue.','Frees context during extended work.'],
 ['Start a new session without notes.','Loses decisions made so far.'],
 ['Keep going until it runs out.','Quality degrades as context fills.'],
 ['Delete CLAUDE.md to save space.','Removes instructions you need.']]],
['5.4','Over a long session Claude forgets design decisions made an hour ago. What keeps them available?',[
 ['Record decisions in a notes (scratchpad) file and refer to it.','Persists key findings beyond the context window.'],
 ['Repeat the decisions in every prompt by hand.','Error-prone and tedious.'],
 ['Raise max_tokens.','Controls reply length, not memory.'],
 ['Ask Claude to try harder to remember.','Not a mechanism.']]],
['3.2','A /brainstorm-alternatives skill generates many speculative options that later confuse the main implementation conversation. What should you set?',[
 ['context: fork in the skill’s frontmatter.','Runs it in an isolated context and returns a summary.'],
 ['allowed-tools: Read','Limits tools, not context.'],
 ['argument-hint','Helps with arguments only.'],
 ['Move it into CLAUDE.md.','Loads it into every session.']]],
['4.2','Generated docstrings vary in structure across files. Prose instructions have not helped. What is most effective?',[
 ['Two or three example docstrings showing the exact format.','Examples give consistent format where prose fails.'],
 ['A longer prose description.','More of what already failed.'],
 ['A linter that rejects bad docstrings.','Detects but does not guide generation.'],
 ['Lower temperature.','Less varied, not necessarily correct.']]],
['3.2','Which TWO files belong in the repo’s .claude/ folder, committed to git?',[
 ['.claude/commands/review.md, the team review command.','Project-scoped, shared via version control.'],
 ['.claude/rules/testing.md, the team testing conventions.','Shared, path-scoped rules.'],
 ['Your personal variant of a team skill.','Personal: ~/.claude/skills/.'],
 ['Your personal preferences file.','Personal: ~/.claude/CLAUDE.md.']],2],
['3.4','Which TWO tasks call for plan mode?',[
 ['Splitting a monolith module into three services.','Architectural, multi-file.'],
 ['Choosing between two caching strategies with different trade-offs.','Multiple valid approaches.'],
 ['Fixing a typo in an error message.','Trivial, direct execution.'],
 ['Adding a null check where a stack trace points.','Clear, single-location fix.']],2]
],
3:[
['1.2','Subagents send results directly to one another, and errors sometimes disappear between them. What architecture fixes this?',[
 ['Route all communication through the coordinator (hub and spoke).','Gives observability and consistent error handling.'],
 ['Let every subagent talk to every other one.','Makes failures harder to trace.'],
 ['Have subagents write to a shared file.','No central error handling.'],
 ['Merge all subagents into one.','Loses specialisation.']]],
['1.3','When passing findings between agents, citations often get mixed into the prose and lost. What format helps?',[
 ['Structured data that separates content from metadata (source URL, document name, page).','Keeps attribution intact between agents.'],
 ['Longer prose with inline citations.','Citations get dropped when prose is condensed.'],
 ['Only the source URLs, without content.','Downstream agents lack the findings.'],
 ['Plain text with a bibliography at the end.','Loses which claim came from which source.']]],
['1.3','From one completed analysis of sources, you want to compare two different report structures without them influencing each other. What do you use?',[
 ['fork_session from the shared analysis baseline.','Independent branches from the same starting point.'],
 ['Run both structures in one session sequentially.','The second sees the first.'],
 ['Two new sessions that redo the analysis.','Repeats work.'],
 ['--resume twice.','Both continue the same conversation.']]],
['2.1','Two tools, analyze_content and analyze_document, have near-identical descriptions, and web results keep going to the wrong one. What fixes the misrouting?',[
 ['Rename and redescribe to remove overlap, for example extract_web_results with a web-specific description.','Distinct names and boundaries guide selection.'],
 ['Add a routing classifier in front.','Over-engineering a description problem.'],
 ['Remove one tool.','May lose needed capability.'],
 ['Tell the coordinator which tool to prefer.','Leaves the ambiguity in place.']]],
['2.1','A generic analyze_document tool is used for summarising, extracting numbers and checking claims, with inconsistent results. What is the better design?',[
 ['Split it into purpose-specific tools such as extract_data_points, summarize_content and verify_claim_against_source.','Clear input/output contracts per purpose.'],
 ['Add a "mode" parameter with free text.','Still one vague tool.'],
 ['Write a longer description for the generic tool.','Does not create clear contracts.'],
 ['Let the model decide what analysis means.','The source of the inconsistency.']]],
['2.3','A subagent’s fetch_url tool sometimes loads unrelated or unsafe pages. How do you constrain it?',[
 ['Replace it with a load_document tool that validates document URLs.','A constrained tool narrows what can happen.'],
 ['Add "only fetch relevant URLs" to the prompt.','Probabilistic.'],
 ['Remove the subagent’s network access entirely.','Breaks the job.'],
 ['Log every fetched URL.','Observes but does not prevent.']]],
['2.2','The search subagent hits an occasional transient timeout. Where should the first retry happen?',[
 ['Inside the subagent; propagate to the coordinator only errors it cannot resolve, with what it tried and any partial results.','Local recovery keeps the coordinator focused.'],
 ['In the coordinator, for every error.','Adds round trips for routine blips.'],
 ['Nowhere; fail the run.','Too brittle.'],
 ['In the user’s browser.','Not part of the system.']]],
['5.3','A niche query returns zero results. Another query times out. How should the subagent report these?',[
 ['Differently: zero results is a valid empty answer; the timeout is an access failure needing a retry decision.','The coordinator needs to know which is which.'],
 ['Both as empty results.','Hides the failure.'],
 ['Both as errors.','Treats a valid answer as failure.'],
 ['Neither; just continue.','Loses information.']]],
['5.6','Your report mixes quarterly revenue figures, news events and technical findings, all as long paragraphs. How should synthesis present them?',[
 ['Financial data as tables, news as prose, technical findings as structured lists.','Render each content type appropriately.'],
 ['Everything as bullet points.','Loses narrative where it matters.'],
 ['Everything as tables.','News and context do not fit tables.'],
 ['Everything as prose, for consistency.','Hard to read numbers.']]],
['5.6','Some findings are backed by many sources; others are disputed. How should the report be structured?',[
 ['Separate sections for well-established and contested findings, keeping each source’s characterisation.','Readers see the strength of evidence.'],
 ['Mix them, ordered by topic only.','Hides how solid each claim is.'],
 ['Drop contested findings.','Loses relevant information.'],
 ['Present the majority view as fact.','Erases genuine disagreement.']]],
['5.1','The synthesis agent misreads a methodology-dependent statistic as directly comparable to another. What should subagents include?',[
 ['Metadata with each finding: dates, source location and methodological context.','Downstream synthesis can compare correctly.'],
 ['Only the headline numbers.','Loses the context needed for comparison.'],
 ['Their entire reasoning chain.','Verbose, not structured context.'],
 ['A confidence score only.','Does not explain the difference.']]],
['5.4','Phase 1 (scoping) produces long notes. Phase 2 subagents need the key conclusions. What do you do before spawning them?',[
 ['Summarise phase 1’s key findings and inject the summary into each phase 2 subagent’s initial context.','Gives each subagent the essentials, compactly.'],
 ['Let phase 2 subagents read the coordinator’s full history.','They do not inherit it.'],
 ['Spawn them without phase 1 context.','They repeat or contradict phase 1.'],
 ['Paste all of phase 1’s notes into every subagent.','Floods their context.']]],
['1.6','The task is an open-ended investigation where each finding suggests the next question. Which decomposition fits?',[
 ['Dynamic, adaptive decomposition that generates subtasks from what is found.','Open-ended work needs to adapt.'],
 ['A fixed sequential pipeline.','Cannot follow new leads.'],
 ['One subagent doing everything.','No parallelism or focus.'],
 ['A random split of the topic.','No logic to coverage.']]],
['5.3','Which TWO are anti-patterns when a subagent fails?',[
 ['Returning an empty result marked as success.','Silently suppresses the error.'],
 ['Terminating the whole workflow on one subagent’s failure.','Throws away recoverable work.'],
 ['Returning structured error context with partial results.','This is the recommended pattern.'],
 ['Retrying a transient failure locally first.','Also recommended.']],2],
['5.6','Which TWO should a document-analysis subagent include in each finding so synthesis keeps provenance?',[
 ['The claim with a supporting excerpt and its source (URL or document and page).','A claim–source mapping.'],
 ['The publication or data-collection date.','Prevents temporal misreadings.'],
 ['Its full internal reasoning.','Bulky and not provenance.'],
 ['The raw HTML of the page.','Noise, not structure.']],2]
],
4:[
['2.5','An engineer wants every file named *.config.js anywhere in the repo. Which tool?',[
 ['Glob with **/*.config.js','File name pattern matching.'],
 ['Grep for "config"','Content search; many false matches.'],
 ['Read the root folder','Does not search subfolders.'],
 ['Edit','Modifies files, does not find them.']]],
['2.5','You need to change one line in a 2,000-line file. The line is unique. Which approach is best?',[
 ['Edit with the unique text as the anchor.','Targeted modification.'],
 ['Read then Write the whole file.','A fallback when Edit cannot find a unique anchor.'],
 ['Bash with echo to overwrite the file.','Risks destroying content.'],
 ['Glob then Write.','Glob does not edit.']]],
['2.4','The agent makes dozens of exploratory queries just to learn table names before answering database questions. What reduces this?',[
 ['Expose the database schema as an MCP resource.','Gives visibility without exploratory calls.'],
 ['Allow unlimited queries.','More calls, same waste.'],
 ['Paste the schema into every prompt by hand.','Works, but stale and manual.'],
 ['Tell the agent to guess table names.','Produces errors.']]],
['2.4','Your personal experimental MCP server works for you, but a teammate’s Claude Code does not show it. Why?',[
 ['It is configured in your user-scoped ~/.claude.json, which is personal.','Expected: only project .mcp.json is shared.'],
 ['MCP servers only work for the repo owner.','No such rule.'],
 ['Their Claude Code is out of date.','Not the cause here.'],
 ['Two people cannot use MCP at once.','Not a limitation.']]],
['2.1','An internal MCP tool named query is rarely chosen, even for questions it answers best. What change helps most?',[
 ['Rename it (for example search_service_catalog) and describe what it searches and what it returns.','Clear names and descriptions drive selection.'],
 ['Disable the built-in tools.','Removes useful tools.'],
 ['Tell the agent to try query first.','A blanket rule.'],
 ['Make it return more data.','Does not affect selection.']]],
['2.3','A documentation-writer subagent occasionally runs destructive shell commands. What should you change?',[
 ['Remove Bash from its tool list; give it only the tools its role needs.','Scoped tools prevent misuse.'],
 ['Warn it in the prompt.','Probabilistic.'],
 ['Log its commands.','Detects after the damage.'],
 ['Give it more tools so it has options.','Increases the risk.']]],
['5.4','The main agent must coordinate a large investigation but keeps drowning in raw file contents. What helps?',[
 ['Spawn subagents for specific questions (for example "trace the refund flow") and keep only their summaries.','Isolates verbose exploration.'],
 ['Read everything into the main agent.','Exhausts its context.'],
 ['Answer from general knowledge.','Not grounded in this code.'],
 ['Raise max_tokens.','Reply length, not context.']]],
['2.5','A config key must be renamed across about 200 files. What workflow is reliable?',[
 ['Grep to find every occurrence, Edit each, then Grep again to confirm none remain.','Find, change, verify.'],
 ['Read all 200 files first.','Wastes context.'],
 ['Write every file from memory.','Risks losing content.'],
 ['Glob for files named after the key.','Key names are inside files.']]],
['1.1','A productivity agent stops after exactly 25 iterations, often mid-task. The cap is its only stop condition. What should change?',[
 ['Stop on stop_reason "end_turn"; keep a generous cap only as a safety net.','stop_reason is the primary signal.'],
 ['Raise the cap to 100.','Still cuts some tasks short and is not the real signal.'],
 ['Stop when the reply contains "finished".','Text parsing is fragile.'],
 ['Remove all limits.','A safety net is still useful.']]],
['3.2','Engineers keep asking the agent to generate the same service boilerplate with slightly different names. What should you build?',[
 ['A project skill for the boilerplate, with argument-hint for the service name and allowed-tools limited to writing files.','Repeatable, shared, safely scoped.'],
 ['A long CLAUDE.md section with the template.','Loads into every session.'],
 ['A personal command on one laptop.','Not shared.'],
 ['Nothing; prompt it each time.','Inconsistent results.']]],
['2.2','An MCP ticket tool returns "no tickets found" when its auth token has expired. Engineers think they have no tickets. What should it return?',[
 ['A permission/auth error, distinct from a valid empty result.','Access failures must not look like empty results.'],
 ['An empty list, as it does now.','Misleading.'],
 ['A transient error that retries forever.','Expired auth does not fix itself.'],
 ['Cached tickets from yesterday.','Stale data presented as current.']]],
['2.4','A teammate’s Claude Code fails to start the project’s GitHub MCP server, which uses ${GITHUB_TOKEN}. What is the right fix?',[
 ['They set GITHUB_TOKEN in their own environment.','Expansion reads each person’s environment.'],
 ['Commit a token into .mcp.json.','Leaks a secret.'],
 ['Remove the server from the project.','Breaks it for everyone.'],
 ['Move it to their CLAUDE.md.','CLAUDE.md does not configure servers.']]],
['5.4','After a crash, a long multi-agent migration analysis must resume without redoing finished work. What design enables this?',[
 ['Each agent writes its state to a known location; on restart the coordinator loads a manifest and passes the state back in.','Structured crash recovery.'],
 ['Rely on the conversation history.','Lost in the crash.'],
 ['Restart from scratch.','Repeats finished work.'],
 ['Ask engineers what was done.','The system should track it.']]],
['2.5','Which TWO tool choices are correct?',[
 ['Grep to find where an error message string appears.','Content search.'],
 ['Glob to find all **/*.sql files.','Path pattern matching.'],
 ['Read on every file to search for a function.','Wasteful; use Grep.'],
 ['Edit to list files in a folder.','Edit modifies files.']],2],
['5.4','Which TWO keep an agent accurate during a three-hour codebase exploration?',[
 ['A scratchpad file of key findings it refers back to.','Persists findings beyond context limits.'],
 ['Delegating specific questions to subagents.','Keeps verbose output out of the main context.'],
 ['Reading every file at the start.','Floods the context.'],
 ['Raising max_tokens.','Does not affect context capacity.']],2]
],
5:[
['3.6','Your CI script posts findings as inline PR comments using each finding’s file and line. Why use --json-schema in addition to --output-format json?',[
 ['It enforces the fields your script needs (file, line, severity, message) in every finding.','Machine-parseable and complete.'],
 ['It makes the review faster.','Not its purpose.'],
 ['It stops Claude from waiting for input.','That is what -p does.'],
 ['It is required for -p to work.','-p works without it.']]],
['4.6','Claude Code generates tests in one CI step. How should those tests be reviewed?',[
 ['By a separate, independent Claude instance without the generator’s context.','Independent review catches what self-review misses.'],
 ['By the same session, asked to double-check.','Retains its own reasoning and assumptions.'],
 ['Not at all; generated tests are trusted.','Unchecked tests can be wrong.'],
 ['By the same session with a stricter prompt.','Same blind spots.']]],
['4.1','The review prompt says "check that comments are accurate", producing many nit-picks. What is a more precise instruction?',[
 ['"Flag a comment only when the behaviour it claims contradicts what the code actually does."','Explicit, testable criterion.'],
 ['"Be careful about comments."','Still vague.'],
 ['"Only flag high-confidence comment issues."','Confidence wording does not improve precision.'],
 ['"Ignore comments entirely."','Misses real contradictions.']]],
['4.1','Developers complain that reviews flag minor style issues and accepted local patterns. What should the prompt define?',[
 ['Which categories to report (bugs, security) and which to skip (minor style, established local patterns).','Categorical criteria cut false positives.'],
 ['A request to be less picky.','Vague.'],
 ['A cap of five findings.','Arbitrary; may drop bugs.'],
 ['A higher temperature for variety.','Irrelevant.']]],
['4.2','Test generation is inconsistent at spotting branch-level coverage gaps (for example an untested else branch). What helps most?',[
 ['Few-shot examples that show such gaps and the tests that cover them.','Examples teach the ambiguous cases.'],
 ['Asking for "more tests".','Quantity, not the right tests.'],
 ['A larger model.','Does not define what you want.'],
 ['Running coverage after generation only.','Detects, does not guide.']]],
['4.4','Some JSON findings validate against the schema but point at lines that are not in the diff. What should the pipeline do?',[
 ['Validate the line numbers against the diff and retry with the specific errors listed.','Semantic validation plus feedback retry.'],
 ['Post them anyway.','Comments land in the wrong place or fail.'],
 ['Tighten the JSON schema.','The schema cannot know the diff.'],
 ['Drop the whole review.','Throws away good findings.']]],
['4.5','A nightly job generates tests for 300 changed files. Results are needed by morning. Which API approach and correlation method fit?',[
 ['The Message Batches API, with a custom_id per file (for example a short id mapped to the file path).','Latency-tolerant, half the cost, results matched by id. custom_id allows only letters, digits, - and _ (up to 64 characters), so a raw path like src/app.ts cannot be used directly.'],
 ['Synchronous calls, matched by response order.','Costs more; order is not a reliable key.'],
 ['Batches, matched by result order.','Use custom_id, not order.'],
 ['One request containing all 300 files.','Attention and size problems.']]],
['3.6','Generated tests are often trivial, such as testing getters. How do you raise their value?',[
 ['Document what makes a valuable test, plus the available fixtures, in the project CLAUDE.md.','Gives CI runs your quality bar.'],
 ['Ask for "good tests".','Undefined.'],
 ['Delete trivial tests afterwards.','Wasted generation.'],
 ['Generate twice as many.','More trivial tests.']]],
['4.2','Reviewers disagree whether a pattern is a bug in ambiguous cases, and so does the bot. What helps the bot decide consistently?',[
 ['2–4 targeted examples of ambiguous cases, each explaining why one decision was chosen over the alternative.','Shows the reasoning to generalise from.'],
 ['A rule: "when unsure, flag it".','Increases false positives.'],
 ['A rule: "when unsure, skip it".','Misses real issues.'],
 ['Majority vote over three runs.','Averages inconsistency.']]],
['4.5','Before rolling a new review prompt out to every repository, how should you check it?',[
 ['Run it on a sample of past PRs with known issues and refine until results are good.','Refine on a sample before scaling.'],
 ['Roll it out and watch complaints.','Developers pay for your testing.'],
 ['Ask the model whether the prompt is good.','Not evidence.'],
 ['Test it on one tiny PR.','Too small to judge.']]],
['4.3','A custom CI script calls the Claude API directly (not Claude Code) and must get findings in a fixed structure. What is the most reliable method?',[
 ['Define a tool whose input schema is the findings structure and read the tool_use input.','Schema-compliant structured output.'],
 ['Ask for JSON in the prompt.','Can fail to parse.'],
 ['Parse markdown headings.','Fragile.'],
 ['Use a larger max_tokens.','Unrelated to structure.']]],
['5.1','On very large diffs the review misses issues in the middle files. What can you do in the input?',[
 ['Start with a summary of the changed files and key areas, and give each file an explicit section header.','Mitigates lost-in-the-middle.'],
 ['Shuffle the file order.','Moves the problem.'],
 ['Remove the headers to save tokens.','Makes structure harder to follow.'],
 ['Put the largest file first.','Not a fix for position effects.']]],
['3.6','The pipeline reuses the session that wrote a feature to write its own review summary. Reviewers say it glosses over problems. Why?',[
 ['That session retains its reasoning and is less likely to question its own decisions.','Use an independent instance for review.'],
 ['The summary prompt is too long.','Not the cause.'],
 ['It needs a higher temperature.','Unrelated.'],
 ['It should use --verbose.','Logging, not review quality.']]],
['3.6','Which TWO flags matter for a non-interactive CI run with machine-readable output?',[
 ['-p (print mode)','Runs without waiting for input.'],
 ['--output-format json','Machine-readable output.'],
 ['--batch','Not a Claude Code flag.'],
 ['--interactive','The opposite of what CI needs.']],2],
['4.1','Which TWO reduce false positives in automated review?',[
 ['Explicit criteria for what to report and what to skip.','Precision through categories.'],
 ['Few-shot examples contrasting acceptable patterns with real issues.','Teaches the distinction.'],
 ['"Be conservative" in the prompt.','Vague; does not improve precision.'],
 ['A 90% self-confidence cut-off.','Self-confidence is poorly calibrated.']],2]
],
6:[
['4.3','Every invoice has an invoice number; only some have a PO number. How should the schema treat them?',[
 ['Invoice number required; PO number optional (nullable).','Required only for what is always present.'],
 ['Both required.','Forces invented PO numbers.'],
 ['Both optional.','Loses the guarantee for invoice numbers.'],
 ['Both as free text in one field.','Loses structure.']]],
['4.3','Some documents state a currency ambiguously ("$" could be USD or CAD). How should the schema handle this?',[
 ['Include an "unclear" enum value so the model does not have to guess.','An honest option for ambiguous cases.'],
 ['Default to USD.','Silently wrong for some documents.'],
 ['Make currency free text.','Loses consistency.'],
 ['Drop the currency field.','Downstream needs it.']]],
['4.3','With tool_choice "auto", the extractor sometimes replies "This doesn’t look like an invoice" in text. You need structured output for every document. What should you do?',[
 ['Use tool_choice "any" (or force the tool) and let the schema express "not an invoice", for example a document_type field.','Guarantees structured output; ambiguity lives in the data.'],
 ['Keep "auto" and parse the text replies.','Two formats to handle.'],
 ['Add "always use the tool" to the prompt.','Still probabilistic.'],
 ['Retry until a tool call appears.','Wasteful.']]],
['4.4','An extraction fails validation because a date came back as "March 4" instead of ISO 8601. Will a retry with the error help?',[
 ['Yes: format errors are what retry-with-feedback fixes well.','The information exists; only the format was wrong.'],
 ['No: retries never help.','They do for format and structure errors.'],
 ['Only with a higher temperature.','Feedback, not randomness, fixes it.'],
 ['Only with a different model.','Unnecessary.']]],
['4.3','Your extraction now uses tool use with a strict schema. Which problem can still occur?',[
 ['Line items that do not add up to the stated total.','Semantic errors still need validation.'],
 ['Invalid JSON syntax.','Eliminated by schema-enforced output.'],
 ['A missing required field.','Enforced by the schema.'],
 ['A number where a string is required.','Enforced by the schema.']]],
['4.5','Documents arrive until 6 pm and results are needed by 8 am (14 hours). Can the Message Batches API meet this?',[
 ['Not reliably: batches can take up to 24 hours with no latency guarantee, so use synchronous calls for this deadline.','The window exceeds the deadline.'],
 ['Yes, batches usually finish quickly.','"Usually" is not a guarantee.'],
 ['Yes, if you split it into smaller batches.','Each batch still has a 24-hour window.'],
 ['Yes, batches have a 12-hour guarantee.','There is no such guarantee.']]],
['4.5','How should you set custom_id for a batch of 20,000 invoices?',[
 ['Use each document’s unique id, so results and failures map back to the source.','Correlates request and response.'],
 ['Use the position in the batch.','Fragile if you resubmit subsets.'],
 ['Leave it blank.','Cannot match results.'],
 ['Use the same id for all.','Cannot tell results apart.']]],
['5.5','A document’s text and its summary table give different totals. What should happen to this extraction?',[
 ['Route it to human review with the conflict flagged.','Contradictory sources need a person.'],
 ['Use the table value.','An arbitrary choice.'],
 ['Use the text value.','Also arbitrary.'],
 ['Average them.','Invents a value.']]],
['5.5','Reviewers can check 200 extractions a day, but 2,000 are flagged. How should you prioritise?',[
 ['Lowest calibrated confidence and documents with conflicts first.','Spend scarce attention where errors are likeliest.'],
 ['Oldest first.','Ignores risk.'],
 ['Random order only.','Wastes reviewer time on safe items.'],
 ['Largest documents first.','Size is not risk.']]],
['5.1','A 180-page contract must be fully extracted, but fields from the middle sections are often missed. What helps?',[
 ['Extract section by section, then merge, annotating conflicts between sections.','Avoids lost-in-the-middle on long inputs.'],
 ['Send the whole contract with a stronger instruction.','Position effects remain.'],
 ['Only extract the first 50 pages.','Misses data.'],
 ['Increase max_tokens.','Output length, not attention.']]],
['4.2','Product sheets say things like "about 3 feet" or "roughly a metre", and the model invents precise values. What helps most?',[
 ['Few-shot examples showing how to record informal measurements faithfully (for example value plus an approximate flag).','Reduces hallucination in extraction.'],
 ['Make the field required.','Pressures the model to invent.'],
 ['Reject informal documents.','Loses data.'],
 ['Ask for more decimal places.','Precision the source does not have.']]],
['4.4','Within one document, a capacity appears as 5,000 mAh in the text and 4,800 mAh in the spec table. What should the extraction output?',[
 ['Both values with their locations, plus conflict_detected set to true.','Preserves the conflict for review.'],
 ['The larger value.','Arbitrary.'],
 ['The value from the text.','Arbitrary.'],
 ['Nothing for that field.','Loses information.']]],
['4.4','After two retries with specific feedback an extraction still fails validation. What next?',[
 ['Stop retrying and route it to human review with the errors.','Retries have a limit; escalate the rest.'],
 ['Keep retrying until it passes.','May loop or end in invented values.'],
 ['Accept it anyway.','Bad data downstream.'],
 ['Delete the document.','Loses work.']]],
['4.4','Which TWO should a retry request include?',[
 ['The original document.','The model needs the source to correct against.'],
 ['The failed extraction and the specific validation errors.','Shows exactly what to fix.'],
 ['A generic "please try again".','No guidance.'],
 ['A higher temperature setting.','Randomness is not feedback.']],2],
['5.5','Before reducing human review of high-confidence extractions, which TWO should you do?',[
 ['Check accuracy separately for each document type and field.','Aggregates can hide weak segments.'],
 ['Set up ongoing stratified random sampling of high-confidence items.','Keeps measuring errors and catches new patterns.'],
 ['Rely on overall accuracy alone.','Can mask poor segments.'],
 ['Use the model’s average self-reported confidence.','Uncalibrated.']],2]
]
}};
