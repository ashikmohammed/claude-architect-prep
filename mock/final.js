/* Final check: 60 fresh questions (10 per scenario), held back from every other page.
   Take it once, a day or two before the exam, as an unseen measure of readiness.
   The domain mix is weighted toward the exam guide (D1 16, D2 11, D3 12, D4 11, D5 10).
   Every question is original, written for this project against the task statements in
   Anthropic's "Claude Certified Architect – Foundations Exam Guide" (v1.0). None is copied.
   Format: [taskStatement, stem, [[option, why], ...], k]; the first k options are correct. */
window.FINAL = {q:{
1:[
 ['1.1','Claude’s reply has stop_reason "tool_use" and contains two tool_use blocks: get_customer and lookup_order. How should your loop send the results back?',[
  ['Run both tools, then send one user message holding two tool_result blocks, each with the matching tool_use_id.','Every tool_use in a turn needs its tool_result in the next user message, matched by id.'],
  ['Send two user messages, one per tool_result, in the order the tools finished.','Results for one assistant turn belong together in the single user message that follows it.'],
  ['Run only the first tool; Claude will ask for the second again.','Dropping a requested tool call breaks the turn and wastes a round trip.'],
  ['Paste both results into one text block so the model can read them together.','Plain text loses the tool_use_id link; results must be tool_result blocks.']]],
 ['1.1','To save tokens, a developer removes old assistant tool_use blocks from the history but keeps their tool_result blocks. What happens, and what is the better approach?',[
  ['Requests fail or confuse the model because each tool_result must follow its tool_use; trim history by summarising whole completed exchanges instead.','tool_use and tool_result are a pair; cut or summarise complete exchanges, never half of one.'],
  ['It works and is the recommended way to save tokens.','Orphaned tool_result blocks are invalid: they reference ids that no longer exist.'],
  ['It works as long as the system prompt explains what was removed.','The prompt cannot repair the broken pairing in the message list.'],
  ['Remove the tool_result blocks too, and keep nothing about those calls.','The facts learned from those calls are then lost; summarise them instead.']]],
 ['1.4','After get_customer succeeds, your code appends "The customer is verified." to the system prompt. Sometimes the model calls process_refund for an unverified customer anyway. What is the reliable fix?',[
  ['Keep a verified flag in your application’s session state and have the refund tool (or a PreToolUse hook) refuse to run until it is set.','A gate in code holds every time; text in the prompt is only guidance.'],
  ['Repeat the sentence at the start and end of the system prompt.','Still probabilistic; the model can still skip it.'],
  ['Ask the model to state “verified: yes” before every refund.','The model can state it without it being true.'],
  ['Lower the temperature so the model follows instructions more closely.','Temperature does not turn a prompt rule into a guarantee.']]],
 ['1.4','A customer asks for two things: a refund for a damaged lamp (within policy) and compensation for a missed delivery day (no policy covers it). What should the agent do?',[
  ['Process the refund, escalate the compensation request with a structured handoff, and tell the customer clearly what was done and what happens next.','Resolve what you can, escalate only what needs a human, and give one clear reply.'],
  ['Escalate the whole conversation, because one part needs a human.','Makes the customer wait for something the agent could finish now.'],
  ['Hold the refund until a human decides on the compensation.','Needlessly couples two independent issues.'],
  ['Process the refund and leave the compensation question unanswered.','Silently dropping one concern fails the customer.']]],
 ['1.5','Policy says refunds go back to the original payment method. Occasionally the model calls process_refund with method "store_credit". Which hook behaviour is best?',[
  ['A PreToolUse hook denies the call with a reason (“Refunds must use the original payment method”), so the model retries correctly and tells the customer the right thing.','The model learns the rule from the reason and its message to the customer stays accurate.'],
  ['A PreToolUse hook silently rewrites the method to the original payment method.','The refund is right, but the model may still tell the customer they got store credit.'],
  ['A PostToolUse hook reverses store-credit refunds after they run.','Lets the wrong action happen first; prevention belongs before the call.'],
  ['Add the rule to the system prompt in capital letters.','Still probabilistic, and hooks exist exactly for hard rules.']]],
 ['1.5','lookup_order returns the customer’s full card number and home address. The agent never needs them, and they must not reach the model. Where should you handle this?',[
  ['A PostToolUse hook that redacts those fields from the result before the model sees it.','PostToolUse runs between the tool and the model, so the data never enters the context.'],
  ['A system-prompt instruction not to repeat card numbers.','The data still enters the context; the prompt only discourages repeating it.'],
  ['A PreToolUse hook on lookup_order.','PreToolUse sees the input, not the result.'],
  ['Let the model read the data, then filter its final reply.','The sensitive data has already been sent to the model.']]],
 ['2.1','The agent has get_customer (exact customer ID) and search_customers (partial name or email). It often calls search_customers when it already has an exact ID. What should you change first?',[
  ['Rewrite both descriptions to say when to use each, with the input each expects and an example.','Tool descriptions are how the model chooses; make the boundary explicit.'],
  ['Force tool_choice to get_customer on every turn.','Breaks the cases that need search.'],
  ['Remove search_customers.','Loses a needed capability instead of fixing the selection problem.'],
  ['Add “prefer get_customer” to the system prompt.','Weaker than fixing the descriptions the model reads when choosing.']]],
 ['2.2','You are redesigning error results for the support tools. Which TWO fields make an error most useful to the agent?',[
  ['An error category such as transient, validation, permission or business rule.','Tells the agent what kind of problem it is and so how to respond.'],
  ['A flag saying whether retrying could succeed.','Stops pointless retries and enables useful ones.'],
  ['The full server stack trace.','Noise for the model, and it can leak internals.'],
  ['Only the HTTP status code.','Too little to decide between retrying, fixing input, or explaining.']],2],
 ['2.3','The support agent connects to an MCP server with 25 tools, including delete_order and bulk_export. It only needs lookup_order and process_refund. What is the right setup?',[
  ['Expose only the tools it needs: remove the others in configuration (for example disallowedTools for mcp__orders__delete_order and mcp__orders__bulk_export), and pre-approve lookup_order and process_refund.','Scoping tools in configuration removes the risk and improves selection. allowedTools alone only pre-approves; it does not hide the other tools.'],
  ['Tell the agent in the prompt never to use delete_order.','A prompt rule cannot guarantee a dangerous tool is never called.'],
  ['Keep all 25 tools so the agent can handle unexpected requests.','More tools means worse selection and more risk.'],
  ['Add a PostToolUse hook that logs delete_order calls.','Logging after the fact does not prevent the call.']]],
 ['5.2','You plan to escalate whenever the model rates its own confidence below 7 out of 10. Why is this a weak trigger, and what is better?',[
  ['Self-rated confidence is poorly calibrated; escalate on explicit criteria such as a policy gap, a customer request for a human, or no progress after several attempts.','Concrete triggers are predictable and testable; self-ratings are not.'],
  ['It is a strong trigger; the model knows when it is unsure.','Models are often confidently wrong and unsure when right.'],
  ['Use customer sentiment instead: escalate whenever the customer sounds upset.','Frustration alone does not mean the agent cannot resolve the issue.'],
  ['Raise the threshold to 9 so more cases escalate.','Still based on an unreliable signal, and floods human agents.']]]
],
2:[
 ['3.1','Claude Code seems to ignore a rule in your project’s CLAUDE.md. What is the quickest way to see which memory files are actually loaded?',[
  ['Run /memory to list the loaded memory files and open them.','Shows exactly which CLAUDE.md files are in effect for this session.'],
  ['Restart the terminal and hope it reloads.','Guessing; it does not tell you what is loaded.'],
  ['Copy the rule into every directory.','Duplication without diagnosis creates conflicts.'],
  ['Move the rule into a slash command.','Changes how it loads without finding out why it was missed.']]],
 ['3.1','You want Claude Code to always reply in British English and keep explanations short, in every project, without affecting teammates. Where does this go?',[
  ['Your user-level ~/.claude/CLAUDE.md.','User-level memory applies to all your projects and is not shared.'],
  ['The project’s root CLAUDE.md.','Committed to git, so it changes behaviour for the whole team.'],
  ['A .claude/rules/ file in each repo.','Project files, shared through git, and repeated per repo.'],
  ['A skill you invoke at the start of each session.','Needs a manual step each time; memory loads automatically.']]],
 ['3.2','Your /release-notes skill needs a long style guide and a Markdown template. How should you organise them?',[
  ['Put them as supporting files in the skill’s folder and reference them from SKILL.md, so they load only when needed.','Skills can bundle files; keep SKILL.md short and load detail on demand.'],
  ['Paste the style guide and template into SKILL.md.','Makes the skill heavy to load for no benefit.'],
  ['Put them in the root CLAUDE.md so they are always available.','Loads release-note detail into every session.'],
  ['Split them into three separate skills.','Fragments one workflow and makes it harder to use.']]],
 ['3.2','People ask Claude to “write the changelog”, but it never uses your /release-notes skill on its own. What should you change?',[
  ['The skill’s description in its frontmatter: say what it does and when to use it, including words like “changelog”.','Claude decides when to use a skill from its description.'],
  ['Rename the skill folder to changelog.','The name helps a little; the description is what Claude matches on.'],
  ['Add “always use /release-notes” to CLAUDE.md.','Works around a vague description instead of fixing it.'],
  ['Set allowed-tools in the skill.','Controls tools, not when the skill is chosen.']]],
 ['3.3','A file in .claude/rules/ has no paths field in its frontmatter. When does Claude Code load it?',[
  ['Always, at the start of every session, like CLAUDE.md.','Rules without paths apply unconditionally; add paths to load them only for matching files.'],
  ['Never; a rule without paths is ignored.','It is loaded, unconditionally.'],
  ['Only when a file in .claude/rules/ is edited.','Not how rules are triggered.'],
  ['Only when you invoke it with a slash command.','That describes skills and commands, not rules.']]],
 ['3.4','You started what looked like a quick change, but it now touches 14 files and needs a choice between two data models. What should you do?',[
  ['Stop editing, switch to plan mode, explore the impact and agree an approach before changing more files.','Plan mode fits multi-file changes with architectural choices.'],
  ['Keep going and fix problems as they appear.','Risks rework across many files built on the wrong model.'],
  ['Ask Claude to pick a data model and continue.','A design decision like this deserves an explicit, reviewed plan.'],
  ['Start a new session and repeat the same request.','Loses context without changing the approach.']]],
 ['3.5','Claude’s first version of a form component is close but wrong in four small ways, and they interact: the spacing, labels and validation messages all depend on one layout change. What feedback gets it right fastest?',[
  ['One message listing each difference with the expected result, for example exact spacing, labels and validation messages.','The fixes interact, so specific, complete feedback in one message lets Claude fix them together in one pass.'],
  ['“Not quite right, try again.”','Gives nothing to act on, so you get another guess.'],
  ['Fix one issue per message and wait each time.','Sequential fixes suit independent issues. These interact, so fixing one at a time can undo another.'],
  ['Ask for three alternative versions and pick one.','More output to review, none aimed at your actual differences.']]],
 ['3.x','Every developer is asked to approve each npm test run. The team wants tests pre-approved but every other shell command still to ask. What should you do?',[
  ['Add an allow rule such as Bash(npm run test:*) to the project’s .claude/settings.json and commit it.','Shared permissions in settings, scoped to exactly the commands you trust.'],
  ['Start Claude Code with --dangerously-skip-permissions.','Removes every safety prompt, not just the one for tests.'],
  ['Write “you may run tests without asking” in CLAUDE.md.','Instructions do not change the permission system.'],
  ['Ask each developer to approve with “don’t ask again”.','Works per person and is not shared or reviewed.']]],
 ['3.x','You want Prettier to run after every file Claude edits, every time, for the whole team. What is the right mechanism?',[
  ['A PostToolUse hook matching Edit and Write in the project’s .claude/settings.json.','Hooks run deterministically, and project settings are shared via git.'],
  ['“Always run Prettier after editing” in CLAUDE.md.','Usually followed, but not guaranteed.'],
  ['A /format skill developers invoke when they remember.','Depends on people remembering.'],
  ['Each developer’s ~/.claude/settings.json.','Not shared, so behaviour varies across the team.']]],
 ['5.4','You finish a feature and move on to an unrelated bug in the same session. The context is full of the feature work. What is the best move?',[
  ['Record any lasting decisions in CLAUDE.md or a notes file, then /clear and start the bug with a fresh context.','Unrelated work does not need the old context; keep decisions durable elsewhere.'],
  ['Carry on; more context always helps.','Stale, unrelated context distracts and uses up space.'],
  ['/compact and continue as if nothing changed.','Still carries a summary of irrelevant work.'],
  ['Open a second terminal and run both sessions on the same files.','Adds coordination problems without solving the context issue.']]]
],
3:[
 ['1.2','Two search subagents return conflicting figures for the same statistic. How should the system handle it?',[
  ['The coordinator spots the conflict and sends a targeted verification task, or passes both figures with their sources to synthesis.','The coordinator is the hub that resolves or records conflicts with evidence.'],
  ['Let the two subagents message each other until they agree.','Bypasses the coordinator and hides the disagreement.'],
  ['Keep whichever result arrived last.','Arbitrary; arrival order is not evidence.'],
  ['Drop both figures to avoid confusion.','Throws away information instead of resolving it.']]],
 ['1.2','The coordinator keeps asking for “one more round” of research and rarely finishes. What design fixes this?',[
  ['Give the coordinator explicit coverage criteria to check results against, plus a cap on refinement rounds.','Clear stop criteria turn open-ended refinement into a bounded loop.'],
  ['Remove its ability to start another round.','Then real gaps cannot be filled.'],
  ['Ask subagents to return longer results so fewer rounds are needed.','Volume is not coverage, and it bloats the context.'],
  ['Stop after a fixed time, whatever the results.','May stop with obvious gaps and no record of them.']]],
 ['1.3','The coordinator tells a subagent: “Research AI in healthcare.” It comes back with only US consumer apps, while the user wanted European hospital systems. What went wrong?',[
  ['Subagents do not inherit the coordinator’s context; the task should state the goal, scope, constraints and expected output.','A subagent only knows what you put in its prompt.'],
  ['The subagent needs a larger model.','A bigger model cannot guess context it was never given.'],
  ['The subagent should have read the coordinator’s conversation history automatically.','Subagents start with a fresh context by design.'],
  ['Run three subagents with the same prompt and merge results.','Three under-specified tasks give three wrong answers.']]],
 ['1.3','The coordinator often sends work to the wrong subagent type, for example document analysis to the web searcher. What should you fix first?',[
  ['Each AgentDefinition’s description: state clearly what it is for and when to use it.','The coordinator chooses subagents from their descriptions.'],
  ['Merge all subagents into one general agent.','Loses the benefits of focused roles and scoped tools.'],
  ['Hard-code the order in which subagents are called.','Removes adaptiveness instead of fixing the selection signal.'],
  ['Give every subagent every tool so the choice does not matter.','Hurts tool selection and safety in every subagent.']]],
 ['1.6','You need a weekly report with the same five fixed sections, each built from known data sources. Which decomposition fits best?',[
  ['A fixed sequence of steps (prompt chaining), one per section, then assembly.','Known, stable steps suit a predictable pipeline.'],
  ['A coordinator that invents a new plan each week.','Adds variability where none is needed.'],
  ['One huge prompt that does everything in a single call.','Harder to check and fix each section.'],
  ['Spawn subagents at random until all sections exist.','No structure; unreliable coverage.']]],
 ['2.1','The web search tool returns poor results because the model passes full sentences as queries. Its description just says “Searches the web.” What should you change?',[
  ['Expand the description: what it returns, the query style that works (short keywords), limits, and an example query.','Descriptions shape how the model calls a tool, not just whether it does.'],
  ['Clean every query in code before sending it.','A patch that hides the problem; the model never learns the right input.'],
  ['Increase the number of results returned.','More poor results do not fix poor queries.'],
  ['Add a second search tool for keywords.','Two overlapping tools make selection harder.']]],
 ['2.3','The coordinator has been given all 30 tools that any subagent uses, and its tool choices have become erratic. What is the better distribution?',[
  ['Give each subagent only the few tools its role needs, and the coordinator only what it needs to delegate and assemble.','Fewer, role-specific tools improve selection and limit risk.'],
  ['Keep all 30 on the coordinator and add a long tool guide to its prompt.','More prompt text does not fix an oversized tool set.'],
  ['Give every agent all 30 tools for flexibility.','Spreads the same selection problem everywhere.'],
  ['Remove tools until the coordinator stops making mistakes.','Random cuts can remove tools that roles actually need.']]],
 ['5.3','A document subagent gets “access denied” on a paywalled journal. What should it do?',[
  ['Treat it as a non-retryable access error: don’t retry the same source, try other sources if in scope, and report what was blocked.','Retrying a permission error wastes time; reporting it keeps the gap visible.'],
  ['Retry with backoff until it works.','Access errors do not fix themselves.'],
  ['Return “no relevant information found”.','Hides a failure as an empty result.'],
  ['Stop the whole research run.','One blocked source should not end the task.']]],
 ['5.6','Some sources are peer-reviewed studies; others are vendor blog posts. Which TWO should each finding carry so the report can weigh them properly?',[
  ['The source type or credibility (for example peer-reviewed, vendor, news).','Lets synthesis weight evidence and say so in the report.'],
  ['The publication date.','Lets the report flag dated evidence and compare like with like.'],
  ['A star rating the model invents for each source.','Made-up scores add false precision.'],
  ['Only the finding’s text, to keep messages short.','Loses everything needed to judge it.']],2],
 ['5.1','After two rounds of summarising, exact figures such as “€4.2bn in 2025” have become “several billion recently”. What prevents this?',[
  ['Keep key facts (numbers, dates, names, sources) in a structured block that is passed along unchanged, and summarise only the narrative.','Summaries lose precision; structured facts survive each handoff.'],
  ['Summarise more aggressively to make room.','Loses even more detail.'],
  ['Ask the model to “be careful with numbers”.','Does not stop progressive summarising from eroding them.'],
  ['Pass every full raw document to every agent.','Overloads context and buries the facts.']]]
],
4:[
 ['2.5','The agent needs to find out why a service crashed, using an 8,000-line log file. What is the efficient way?',[
  ['Grep the log for the error pattern (for example “OOM”), then Read only the lines around each match.','Search first, then read the narrow part that matters.'],
  ['Read the whole file in one go.','Floods the context with irrelevant lines.'],
  ['Glob for *.log and read every match.','Glob finds files by name; it does not search inside them.'],
  ['Ask the engineer to paste the relevant part.','The agent has tools to do this itself.']]],
 ['2.5','The agent wants to replace a 30-line generated config file with a completely new version. Which tool fits?',[
  ['Write, with the full new contents (after reading the current file).','Write replaces a whole file; it suits full rewrites and new files.'],
  ['Edit, once for every line.','Many fragile edits for what is a single replacement.'],
  ['Grep, to find each line first.','Searching does not change the file.'],
  ['Bash with echo redirection.','Built-in Write is clearer, safer and tracked.']]],
 ['2.5','The agent calls Edit on a file it has not opened in this session, and the call fails. What should it do?',[
  ['Read the file first, then make the Edit with text that matches exactly.','Edit relies on the file having been read, so the replacement matches its real contents.'],
  ['Retry the same Edit several times.','Repeats the same failure.'],
  ['Use Write to overwrite the file from memory.','Risks losing content the agent never saw.'],
  ['Switch to Bash with sed.','Bypasses the safer built-in workflow without fixing the cause.']]],
 ['2.4','You added an MCP server to the project, but its tools don’t appear in Claude Code. What should you check first?',[
  ['Run /mcp to see whether the server connected and which tools it exposes.','Shows server status and errors directly.'],
  ['Rewrite the server in another language.','Drastic before knowing what failed.'],
  ['Add the tool names to CLAUDE.md.','Text cannot connect a server.'],
  ['Restart your computer.','Guessing; /mcp tells you what is wrong.']]],
 ['2.1','get_ticket returns about 200 fields, and most conversations need only 6. Results crowd the context. What is the better tool design?',[
  ['Return a concise default view with the key fields, and add an optional parameter to request more detail.','Shape outputs for the common case; keep detail available on demand.'],
  ['Keep returning all 200 fields in case they matter.','Costs context on every call for rarely used data.'],
  ['Return the ticket as one long text string.','Harder to use and still large.'],
  ['Add a second, nearly identical tool for the short version.','Overlapping tools make selection harder.']]],
 ['2.2','An MCP tool’s backend query fails while running. How should the server report this so the agent can react?',[
  ['Return a tool result marked isError, with a clear message (and ideally category and retryable).','Execution errors belong in the result, where the model can see and handle them.'],
  ['Return a normal success result with an empty list.','Looks like “no data” and misleads the agent.'],
  ['Raise a protocol-level error, as for an unknown tool.','Protocol errors are for bad requests, not tool failures the model should reason about.'],
  ['Crash the server so someone notices.','Breaks every tool for one failure.']]],
 ['1.7','You want to carry on with your most recent conversation in this project directory, straight away, without choosing from a list. Which command fits?',[
  ['claude --continue','Continues the most recent conversation in the current directory.'],
  ['claude --resume, then pick the session from the list.','Works, but makes you choose; --resume is for picking a specific earlier session.'],
  ['claude -p "continue"','-p runs a one-off non-interactive prompt.'],
  ['Open a new session and paste the old transcript.','Loses tool results and structure; resuming keeps them.']]],
 ['1.6','A test fails intermittently and nobody knows why. How should the agent approach it?',[
  ['Investigate adaptively: gather evidence, form hypotheses, and let each finding decide the next step.','Open-ended debugging needs dynamic decomposition, not a fixed script.'],
  ['Run a fixed checklist of ten steps in order.','Rigid steps cannot follow evidence.'],
  ['Rewrite the test until it passes.','Hides the bug instead of finding it.'],
  ['Retry the test until it passes and close the issue.','Ignores a real defect.']]],
 ['1.6','You need to migrate 40 independent modules to a new API, following one agreed pattern. What structure fits?',[
  ['Write the pattern once, run per-module subtasks (in parallel where possible) with that pattern, then verify each and integrate.','Independent units suit parallel subtasks with a shared spec and a check step.'],
  ['One session migrates all 40 modules in a single pass.','Context fills up and quality drifts across modules.'],
  ['Let each subtask invent its own migration approach.','Inconsistent results across modules.'],
  ['Migrate modules one by one with no shared pattern.','Slow, and inconsistent without a spec.']]],
 ['1.1','Mid-task, the agent asks the engineer a clarifying question and the reply has stop_reason "end_turn". What should your loop do?',[
  ['Return control to the user, and when they answer, add their message and continue with the full history.','end_turn means Claude is waiting; the conversation resumes with context intact.'],
  ['Treat it as an error and retry the same request.','Nothing failed; Claude is asking a question.'],
  ['Start a new conversation with only the answer.','Loses the task context.'],
  ['Keep looping until Claude calls a tool.','Ignores the question and wastes calls.']]]
],
5:[
 ['3.6','A CI job runs Claude Code to review pull requests. It must read code and post findings, but never push commits. Which TWO measures fit?',[
  ['Restrict the run’s tools in configuration (--tools, or --disallowedTools for git push), and pre-approve only what it needs with --allowedTools.','Scope what the CI run may do in configuration. --allowedTools only pre-approves; --tools and --disallowedTools remove tools.'],
  ['Give the job a token that can comment on PRs but cannot push.','Least privilege at the credential level backs up the tool limits.'],
  ['Add “do not push” to the review prompt.','A prompt instruction is not a control.'],
  ['Run with --dangerously-skip-permissions so it never stalls.','Removes the safety you are trying to add.']],2],
 ['3.6','How should the CI job give Claude Code its API key?',[
  ['From the CI system’s secret store, exposed as the ANTHROPIC_API_KEY environment variable at run time.','Secrets stay out of the repo and logs.'],
  ['In the project’s .claude/settings.json.','Committed to git, so the key leaks.'],
  ['Hard-coded in the workflow file.','Visible to anyone who can read the repo.'],
  ['Pasted into CLAUDE.md so Claude can find it.','Leaks the key and is the wrong place for it.']]],
 ['3.6','CI reviews of a large monorepo time out because Claude explores far beyond the change. What helps most?',[
  ['Scope the prompt to the changed files and relevant paths, and cap the run with --max-turns.','Focus the task and bound the loop.'],
  ['Increase the CI timeout to several hours.','Slower and more costly, not more focused.'],
  ['Review the whole repo every time to be safe.','The cause of the timeout.'],
  ['Run the review twice and keep the faster result.','Doubles cost and does not fix the scope.']]],
 ['4.1','The prompt says “be thorough”. Reviews have tripled in length with many low-value notes. What fixes this?',[
  ['Replace the vague instruction with explicit criteria: what to report (with examples) and what to skip.','Concrete criteria beat adjectives such as “thorough”.'],
  ['Add “but be concise”.','Two vague instructions pull in different directions.'],
  ['Cap the review at five findings.','May cut real issues and keep trivial ones.'],
  ['Use a bigger model.','The problem is the instruction, not capability.']]],
 ['4.2','On clean diffs the review bot still invents minor issues. What few-shot change helps?',[
  ['Include an example of a clean diff whose correct output is an empty findings list.','Shows that “no issues” is a valid, expected answer.'],
  ['Add more examples of diffs with many issues.','Reinforces finding something every time.'],
  ['Remove all examples.','Loses the format and the judgement signal.'],
  ['Tell it to find at least one issue per file.','Forces false positives.']]],
 ['4.6','A field is renamed in one file, but another file still reads the old name. Per-file review passes don’t catch it. What should you add?',[
  ['A separate cross-file integration pass that looks at data flow and interfaces between the changed files.','Per-file passes catch local issues; an integration pass catches what crosses files.'],
  ['Review each file twice.','Two local passes still miss cross-file problems.'],
  ['Ask for shorter per-file reviews.','Does not add cross-file visibility.'],
  ['Merge all files into one huge prompt with no structure.','Attention is diluted and local detail suffers.']]],
 ['4.5','Nightly test generation uses the Message Batches API. The results file lists results in a different order from your requests. How do you match them?',[
  ['By each request’s custom_id, which you set to identify the file.','Batch results are not ordered; custom_id is the link.'],
  ['By position in the results file.','Order is not guaranteed.'],
  ['By the content of the generated test.','Fragile and ambiguous.'],
  ['Resubmit requests one at a time instead.','Loses the cost benefit for no reason.']]],
 ['4.4','A finding returned as JSON fails your schema check: severity is missing. What should the pipeline do?',[
  ['Send a retry with the specific validation error (severity is required, one of the allowed values) and the original output.','Specific error feedback lets the model fix exactly what is wrong.'],
  ['Silently set severity to “low”.','Invents data and hides the problem.'],
  ['Drop the finding.','May lose a real issue.'],
  ['Retry with the same request and no feedback.','Likely to repeat the same output.']]],
 ['1.6','Docs-only pull requests run the full security and performance review, which wastes time. What design helps?',[
  ['Route each PR by its change type, so docs-only changes get a light review and code changes get the full set of passes.','Adapt the workflow to the input instead of one fixed pipeline.'],
  ['Skip reviews for every PR to save time.','Throws away the value for code changes.'],
  ['Run the full review only on Fridays.','Arbitrary, and delays feedback.'],
  ['Ask developers to tick a “skip review” box.','Inconsistent and easy to misuse.']]],
 ['5.1','A review prompt contains a 3,000-line diff, then the review instructions, then the task at the very end. Where should long material sit for best results?',[
  ['Put the long diff near the top and the instructions and question at the end.','Long documents first, query last, tends to give better results on long inputs.'],
  ['Put the instructions at the very top and never repeat them.','With a long document after them, they are easy to lose.'],
  ['Split the diff into random halves across two prompts.','Breaks context without a plan.'],
  ['Order does not matter for long prompts.','Placement measurably affects long-context quality.']]]
],
6:[
 ['4.3','Invoice totals come back as "1,234.50", "$1234.5" or 1234.5. How should the schema handle amounts?',[
  ['Make the amount a number with a description of the expected format, and put the currency in its own field (for example an ISO code enum).','Types and clear field descriptions give consistent, usable values.'],
  ['Keep the amount as a free-text string and clean it later.','Pushes the inconsistency downstream.'],
  ['Ask for “a clean number” in the prompt only.','The schema is the stronger, enforceable place for this.'],
  ['Combine amount and currency into one string field.','Harder to validate and compare.']]],
 ['4.3','Your schema has a single "date" field, and the model sometimes fills it with the due date instead of the invoice date. What fixes this?',[
  ['Use separate, clearly described fields such as invoice_date and due_date (nullable when absent).','Precise field names and descriptions remove the ambiguity.'],
  ['Add “use the right date” to the prompt.','Vague; the schema still allows either.'],
  ['Pick whichever date appears first on the page.','Layouts differ; position is not meaning.'],
  ['Drop dates from the schema.','Loses required data.']]],
 ['4.4','The extracted invoice date is after the due date, which is impossible for this supplier. How should the pipeline catch and handle this?',[
  ['Validate business rules in code after extraction, then retry with the specific problem or route to review if it persists.','Schemas check shape; code checks meaning.'],
  ['Trust the schema; it already validated the output.','A schema cannot check that dates make sense together.'],
  ['Swap the two dates automatically.','Guesses, and may hide a real document problem.'],
  ['Ask the model to double-check every field in every request.','Costly and still unverified.']]],
 ['4.4','Some extracted supplier names are just "INVOICE" (the page header). What helps most?',[
  ['Add a semantic check (supplier must not be a document label) and few-shot examples showing where the supplier name really is.','A check catches the error; examples teach the right source.'],
  ['Make supplier_name optional.','Hides the problem instead of fixing it.'],
  ['Lower the temperature.','Does not teach where the supplier name is.'],
  ['Run the extraction three times and take the most common answer.','Can agree on the same wrong value.']]],
 ['4.2','On some invoices the model puts the shipping address in billing_address. What should you add?',[
  ['Few-shot examples of documents with both addresses, showing which goes where.','Examples resolve layout ambiguity better than prose.'],
  ['A longer prose description of addresses.','Less effective than showing correct mappings.'],
  ['Remove shipping_address from the schema.','Loses data and the confusion remains.'],
  ['Post-process to always swap the two fields.','Breaks the documents that were right.']]],
 ['4.5','A team wants the Message Batches API for a pre-merge check that blocks merging until it passes. Is that a good fit?',[
  ['No: batches can take up to 24 hours with no latency guarantee, so blocking checks should use synchronous calls.','Batches suit work that can wait; blocking checks cannot.'],
  ['Yes: batches are faster than synchronous calls.','They are cheaper, not faster.'],
  ['Yes, if requests are small.','Size does not guarantee fast completion.'],
  ['Yes, if you poll every second.','Polling does not speed processing.']]],
 ['5.5','Accuracy is 99% on typed invoices but 85% on handwritten receipts. Overall it is 97%. How should human review change?',[
  ['Measure accuracy per document type and keep review for the weak segment (handwritten receipts) while reducing it for typed invoices.','The overall average hides a weak segment.'],
  ['Stop all review, since 97% is high.','Lets the 85% segment through unchecked.'],
  ['Review everything equally.','Wastes reviewer time on the strong segment.'],
  ['Remove handwritten receipts from reports.','Hides the problem rather than managing it.']]],
 ['5.5','Reviewers correct hundreds of extractions each week. Which TWO steps turn those corrections into better accuracy?',[
  ['Log each correction with the field and error type, and look for recurring patterns.','Patterns show what to fix.'],
  ['Update prompts, examples or schemas for the common errors, then re-check on a labelled test set.','Closes the loop and confirms the change worked.'],
  ['Throw corrections away once fixed.','Loses the signal.'],
  ['Increase review volume without analysing errors.','More effort, same mistakes.']],2],
 ['5.5','Before letting high-confidence extractions skip review, how should you set the confidence threshold?',[
  ['Calibrate it on a labelled validation set: check how accurate extractions above each threshold actually are.','Thresholds must be checked against real outcomes.'],
  ['Use 0.9 because it sounds safe.','Uncalibrated; may not match real accuracy.'],
  ['Let the model pick its own threshold.','Self-assessment is not calibration.'],
  ['Use the same threshold as another team.','Their documents and errors differ.']]],
 ['5.1','You send 30 attachments in one request, and fields from some of them are missed. What is the better approach?',[
  ['Process each document (or section) separately and aggregate the results.','Smaller, focused inputs avoid missed content.'],
  ['Ask the model to “read every attachment carefully”.','Does not fix attention spread over a huge input.'],
  ['Increase max_tokens.','Output length does not fix missed input.'],
  ['Shuffle the attachments and retry.','Changes which ones are missed, not the rate.']]]
]
}};
