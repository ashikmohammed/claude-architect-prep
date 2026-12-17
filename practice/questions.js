/* Practice sets: two original sets of 8 per scenario.
   Every question is written for this project and mapped to a task statement in the official
   "Claude Certified Architect – Foundations Exam Guide" (v1.0, July 2026). None is copied from
   the guide or from other question banks.
   Format: [taskStatement, stem, [[option, why], ...], k]
   The first k options are the correct ones (k defaults to 1); the page shuffles them. */
window.PS = [
/* ───────────── Scenario 1: Customer support resolution agent ───────────── */
{n:1,set:'A',qs:[
['1.5','Your support agent uses three MCP tools from different teams. One returns dates as Unix timestamps, one as ISO 8601, and one as "03/04/26". The agent sometimes tells customers the wrong return deadline. What is the most reliable fix?',[
 ['Add a PostToolUse hook that converts every date to ISO 8601 before the model sees the result.','Normalising in code means the model always reads one format, so the deadline maths is right every time.'],
 ['Tell the agent in the system prompt how to read each date format.','The model still has to interpret three formats correctly every time; that is probabilistic.'],
 ['Ask each backend team to change their API to ISO 8601.','It would work eventually, but it depends on other teams and is not the fix you control now.'],
 ['Add few-shot examples showing correct date conversions.','Helps a little but cannot guarantee correct conversion on every call.']]],
['5.1','Twenty turns into a billing dispute, the agent has summarised earlier history. It now offers the customer "a partial refund" but has lost the exact $47.20 it promised. What prevents this?',[
 ['Keep a "case facts" block (amounts, dates, order ids, promises) outside the summarised history and include it in every request.','Transactional facts stay exact because they are never compressed by summarisation.'],
 ['Switch to a model with a larger context window.','Postpones summarisation but does not protect the numbers when it happens.'],
 ['Summarise more often so summaries stay short.','More frequent summarisation loses more detail, not less.'],
 ['Ask the customer to restate the amount when it matters.','Pushes your system’s failure onto the customer and erodes trust.']]],
['5.2','A customer writes: "Just put me through to a person, please." The issue is a simple address change the agent could do itself. What should the agent do?',[
 ['Escalate to a human straight away, passing a structured summary.','An explicit request for a human is an escalation trigger to honour immediately.'],
 ['Make the address change first, then offer a human if they still want one.','Ignores what the customer explicitly asked for.'],
 ['Ask why they want a human, to see if it can help instead.','Adds friction after a clear request.'],
 ['Check the message sentiment and escalate only if it is negative.','Sentiment is not the trigger here; the explicit request is.']]],
['5.2','A customer asks you to match a competitor’s lower price. Your refund policy covers price adjustments on your own site only, and says nothing about competitors. What should the agent do?',[
 ['Escalate: the policy is silent on this request, which is a policy gap a human should decide.','Policy gaps and exceptions are escalation triggers, not judgement calls for the agent.'],
 ['Approve it as goodwill, since the amount is small.','Invents policy the business never agreed to.'],
 ['Refuse, since the policy does not mention competitors.','Treats silence as a "no", which is also inventing policy.'],
 ['Apply the own-site price rule by analogy.','Stretches a rule to a case it was not written for.']]],
['5.2','get_customer returns three accounts named "J. Smith". What should the agent do next?',[
 ['Ask the customer for another identifier, such as email or postcode, before going on.','Multiple matches need clarification, not a guess.'],
 ['Pick the account with the most recent order.','A heuristic guess can expose another person’s account.'],
 ['Pick the first result returned.','Order of results says nothing about who is asking.'],
 ['Escalate to a human because the lookup was ambiguous.','The agent can resolve this itself by asking one question.']]],
['2.2','When process_refund rejects a refund for breaking policy, the tool returns only "Operation failed". The agent retries five times, then tells the customer there is a technical problem. What should the tool return instead?',[
 ['A structured error: category "business", isRetryable false, and a customer-friendly reason.','The agent can stop retrying and explain the real reason to the customer.'],
 ['The same message with the HTTP status code added.','Still does not say whether retrying could help or what to tell the customer.'],
 ['An empty success result so the conversation can continue.','Hides the failure; the customer thinks a refund happened.'],
 ['A stack trace so the agent can work out the cause.','Internal detail the agent cannot act on and should not show customers.']]],
['1.4','Human agents complain that every escalation makes them read a 40-turn transcript before they can help. What should escalate_to_human send?',[
 ['A structured handoff: customer id, root cause, amounts, what was tried and the recommended action.','Humans can act immediately, and do not need transcript access.'],
 ['The full transcript, highlighted.','Still asks the human to reconstruct the case.'],
 ['The last five turns of the conversation.','Likely drops the facts gathered earlier.'],
 ['A one-line note: "customer needs help".','Too little to act on.']]],
['1.4','Which TWO rules should be enforced in code (hooks or tool logic) rather than in the system prompt?',[
 ['Refunds above $500 must go to a human.','Financial limit: must hold every time, so enforce it in code.'],
 ['No refund until get_customer has returned a verified customer id.','Ordering rule with financial risk: a prerequisite gate in code.'],
 ['Use a warm, plain-English tone.','Style guidance belongs in the prompt.'],
 ['Apologise when a delivery is late.','Behavioural guidance; occasional misses are acceptable.']],2]
]},
{n:1,set:'B',qs:[
['1.4','One message says: "Refund my broken kettle, change my delivery address, and why was I charged twice?" How should the agent handle it?',[
 ['Split it into three items, investigate each (in parallel where possible) with shared context, then give one combined reply.','Decompose multi-concern requests, then synthesise a unified resolution.'],
 ['Handle the refund only, since it came first.','Leaves two of the three concerns unanswered.'],
 ['Escalate, because the message has several issues.','Multiple issues are not a reason to escalate if each is in scope.'],
 ['Ask the customer to send each issue separately.','Pushes work onto the customer that the agent can do.']]],
['1.1','Your loop ends the turn whenever the first content block of Claude’s reply is text. Sometimes the agent stops before running a tool it announced. What is the fix?',[
 ['Continue while stop_reason is "tool_use" and stop when it is "end_turn".','stop_reason is the defined signal; a reply can contain text and a tool_use together.'],
 ['Stop only when the text includes "I’m done".','Parsing natural language for termination is an anti-pattern.'],
 ['Cap the loop at five iterations.','An iteration cap is a safety net, not the primary stop condition.'],
 ['Strip text blocks from replies before checking.','Hides useful text without fixing the termination logic.']]],
['2.3','The support agent has 18 tools, including several analytics and admin tools it rarely needs. Tool selection errors are rising. What is the best change?',[
 ['Give the agent only the 4–5 tools its role needs.','Fewer, role-relevant tools make selection more reliable.'],
 ['Write longer descriptions for all 18 tools.','Helps, but the decision is still harder than it needs to be.'],
 ['Order the tools so the most used come first.','Ordering does not fix decision complexity.'],
 ['Force a specific tool on every turn.','Removes the model’s ability to pick the right tool.']]],
['5.1','lookup_order returns more than 40 fields per order. In long conversations the context fills with order data. Where is the cleanest place to fix this?',[
 ['A PostToolUse hook that keeps only the fields relevant to the case (status, items, amount, dates).','Trims before the data accumulates in context.'],
 ['Ask Claude to ignore irrelevant fields.','The fields still take up context on every turn.'],
 ['Clear the conversation history every ten turns.','Loses facts the agent still needs.'],
 ['Call lookup_order less often.','The agent needs the data; the problem is the size of each result.']]],
['2.2','When the order service times out, lookup_order returns an empty list. The agent tells customers "you have no orders with us". What should change?',[
 ['Return an error for the timeout (transient, retryable) that is distinct from a real empty result.','An access failure and "no matches" need different responses.'],
 ['Tell the agent to treat empty lists with suspicion.','The agent cannot tell the two cases apart from the data.'],
 ['Retry inside the tool forever until data arrives.','Blocks the conversation and never surfaces the outage.'],
 ['Return a fake order so the conversation can continue.','Invents data.']]],
['5.2','A customer is clearly annoyed about a late parcel but has not asked for a human. Re-sending is within the agent’s abilities. What should the agent do?',[
 ['Acknowledge the frustration and offer to re-send; escalate only if they then ask for a person.','Resolve what you can; honour a human request if it comes.'],
 ['Escalate at once because the customer is frustrated.','Frustration alone is not an escalation trigger.'],
 ['Ignore the tone and process the request.','Missing an easy chance to acknowledge the customer.'],
 ['Offer a discount to calm them before anything else.','Invents a remedy outside the case.']]],
['2.4','Before answering policy questions, the agent makes several exploratory tool calls just to find out which policy documents exist. How can you cut these calls?',[
 ['Expose the policy catalogue as an MCP resource the agent can see up front.','Resources show available content without exploratory tool calls.'],
 ['Paste every policy document into the system prompt.','Floods the context with mostly irrelevant text.'],
 ['Add a tool that lists policies.','Still an extra tool call each time; a resource is the intended mechanism.'],
 ['Tell the agent to guess the document name.','Guessing produces failed calls.']]],
['1.5','A PreToolUse hook blocks a $620 refund. What should the hook return so the conversation still goes well?',[
 ['A deny with a reason that says why and what to do instead, for example "use escalate_to_human".','The agent can redirect to the right workflow.'],
 ['Silently drop the tool call.','The agent does not know what happened and may retry.'],
 ['Raise an exception that ends the session.','Abandons the customer mid-case.'],
 ['Change the amount to $500 and let it run.','Rewrites a financial action without consent.']]]
]},

/* ───────────── Scenario 2: Code generation with Claude Code ───────────── */
{n:2,set:'A',qs:[
['3.1','A new developer’s Claude Code ignores the team’s naming conventions that everyone else gets. The conventions live in the tech lead’s ~/.claude/CLAUDE.md. What is the fix?',[
 ['Move the conventions into the project CLAUDE.md and commit it.','User-level files are personal; project-level files reach everyone via git.'],
 ['Send the new developer a copy of the lead’s user file.','Works for one person and drifts over time.'],
 ['Paste the conventions into each session.','Easy to forget and not shared.'],
 ['Put the conventions in a skill.','Skills load on demand; conventions should always apply.']]],
['3.1','Claude follows a rule on your laptop but not on your desktop, with the same repo. What is the quickest way to diagnose it?',[
 ['Run /memory on both machines to see which memory files are loaded.','Shows exactly which CLAUDE.md files each session uses.'],
 ['Reinstall Claude Code on the desktop.','Does not reveal the cause.'],
 ['Add the rule again in capitals.','Guesswork without diagnosis.'],
 ['Clear the conversation and try again.','The loaded memory files do not change.']]],
['3.2','Your /analyze-deps skill prints hundreds of lines of findings, which crowd the main conversation. What should you add to its SKILL.md frontmatter?',[
 ['context: fork, so it runs in an isolated sub-agent context and returns only the result.','Keeps verbose output out of the main session.'],
 ['allowed-tools: Read','Limits tools but does not isolate the output.'],
 ['argument-hint: "[package]"','Prompts for an argument; unrelated to output size.'],
 ['A note asking Claude to be brief.','A request, not isolation.']]],
['3.2','A skill that generates migration files should never run shell commands or delete anything. How do you guarantee that?',[
 ['Set allowed-tools in the skill’s frontmatter to the file tools it needs.','Restricts which tools the skill can use while it runs.'],
 ['Write "do not run shell commands" in the skill body.','Guidance, not a restriction.'],
 ['Run the skill in plan mode.','Plan mode is for planning, not for a skill’s tool limits.'],
 ['Use context: fork.','Isolates context but does not restrict tools.']]],
['3.4','A test fails with a clear stack trace pointing at an off-by-one error in one function. How should you use Claude Code?',[
 ['Direct execution: describe the bug and let it fix the function.','Simple, well-scoped change; planning adds little.'],
 ['Plan mode first, to explore the whole codebase.','Overhead for a one-function fix.'],
 ['Spawn an Explore subagent to map the repo.','Discovery is not needed for a known location.'],
 ['Write a skill for fixing off-by-one errors.','Over-engineering a one-off fix.']]],
['3.5','You describe a data transformation in prose, and Claude’s output differs every time. What is the most effective next step?',[
 ['Give 2–3 concrete input/output examples of the transformation.','Examples remove the ambiguity prose leaves.'],
 ['Rewrite the description to be longer.','More prose often keeps the same ambiguity.'],
 ['Lower the temperature.','Less variation, but not necessarily the right transformation.'],
 ['Ask Claude to be consistent.','A request without a specification.']]],
['3.5','You found three bugs in a generated module. Fixing one changes how the other two should be fixed. How should you give feedback?',[
 ['Describe all three in one detailed message, since the fixes interact.','Interacting issues need to be solved together.'],
 ['One bug per message, in order.','Each fix may undo or conflict with the next.'],
 ['Only report the first, then see what happens.','Leaves known problems to chance.'],
 ['Start a new session for each bug.','Loses the shared context the fixes need.']]],
['3.2','Which TWO belong in skills rather than in CLAUDE.md?',[
 ['A release-notes workflow run once per sprint.','On-demand, task-specific workflow: a skill.'],
 ['A long codebase-analysis routine with verbose output.','On-demand and verbose: a skill, ideally with context: fork.'],
 ['"Use camelCase for variables."','Universal standard: always loaded in CLAUDE.md.'],
 ['"Never add new runtime dependencies without approval."','Always-on rule: CLAUDE.md.']],2]
]},
{n:2,set:'B',qs:[
['3.1','A monorepo has frontend, payments and data packages, each with its own standards file. How should each package’s CLAUDE.md get the right standards?',[
 ['Use @import in each package’s CLAUDE.md to pull in only its relevant standards files.','Modular, and each package loads what applies.'],
 ['Copy all standards into the root CLAUDE.md.','Every package loads everything, most of it irrelevant.'],
 ['Duplicate the text into each package’s CLAUDE.md.','Copies drift out of date.'],
 ['Rely on Claude to find the standards files.','Not deterministic.']]],
['3.1','The root CLAUDE.md has grown to 1,200 lines covering testing, APIs and deployment. What is the more maintainable structure?',[
 ['Split it into topic files in .claude/rules/ (testing.md, api-conventions.md, deployment.md).','Focused files are easier to own and update.'],
 ['Keep one file but add a table of contents.','Still one monolith.'],
 ['Move everything into user-level CLAUDE.md files.','No longer shared with the team.'],
 ['Delete the older half.','Loses rules without deciding which still matter.']]],
['3.3','Terraform conventions should only apply when Claude edits infrastructure files. What do you set up?',[
 ['A .claude/rules/ file with paths: ["terraform/**/*"] in its frontmatter.','The rule loads only when matching files are edited.'],
 ['Add them to the root CLAUDE.md.','Loaded in every session, even when irrelevant.'],
 ['A skill named /terraform.','Requires someone to invoke it.'],
 ['A comment at the top of each .tf file.','Not a Claude Code configuration mechanism.']]],
['3.2','Developers often run /scaffold-endpoint without saying which service it is for, and the skill guesses. What should you add?',[
 ['argument-hint in the skill frontmatter, naming the required parameter.','Shows developers which argument the skill expects when they invoke it, so they supply it.'],
 ['context: fork','Isolation does not ask for missing input.'],
 ['allowed-tools: Write','Restricts tools; unrelated.'],
 ['A CLAUDE.md note listing the services.','Claude still guesses which one.']]],
['3.2','You want a variant of the team’s /review skill with stricter rules for your own use, without affecting teammates. What do you do?',[
 ['Create it in ~/.claude/skills/ under a different name.','Personal, and does not shadow the team version.'],
 ['Edit .claude/skills/review/SKILL.md in the repo.','Changes it for everyone.'],
 ['Create ~/.claude/skills/review with the same name.','A personal skill takes priority over a project skill with the same name, so it would hide the team’s /review for you. Use a different name.'],
 ['Add your rules to the project CLAUDE.md.','Applies to the whole team.']]],
['3.4','A multi-phase task starts with a long discovery phase that fills the context with file listings. How do you protect the main conversation?',[
 ['Run discovery in the Explore subagent and keep only its summary.','Verbose discovery stays out of the main context.'],
 ['Run /compact after every command.','Constant compaction loses detail and interrupts work.'],
 ['Skip discovery and start editing.','Risks wrong changes.'],
 ['Paste the listings into CLAUDE.md for later.','Loads them into every future session.']]],
['3.5','You are asking Claude to implement a tricky date-parsing module. What approach gives the most reliable result?',[
 ['Write tests for expected behaviour and edge cases first, then iterate by sharing failures.','Test-driven iteration gives concrete, checkable feedback.'],
 ['Ask for the implementation, then review it by eye.','Edge cases slip through.'],
 ['Ask Claude to write tests after it implements.','Tests tend to mirror the implementation’s assumptions.'],
 ['Describe the module in more detail.','Still no objective check.']]],
['3.5','You need a caching layer in a domain you don’t know well. Before any code, what should you do?',[
 ['Use the interview pattern: have Claude ask you questions to surface things like invalidation and failure modes.','Brings up considerations you had not thought of.'],
 ['Ask Claude to implement the most common caching approach.','May not suit your constraints.'],
 ['Let Claude choose everything and fix issues later.','Costly rework.'],
 ['Start in direct execution with a short prompt.','Skips the design questions that matter.']]]
]},

/* ───────────── Scenario 3: Multi-agent research system ───────────── */
{n:3,set:'A',qs:[
['1.3','Your coordinator has three AgentDefinitions but never spawns any of them; it does all the research itself. What is the most likely cause?',[
 ['Its allowedTools does not include the subagent tool (Task; named Agent in newer SDK releases).','Without that tool the coordinator cannot spawn subagents.'],
 ['The subagents’ descriptions are too short.','Would affect which one is chosen, not whether any can be.'],
 ['Subagents need their own API keys.','They run under the same configuration.'],
 ['The coordinator’s model is too small.','Capability is not the issue; access is.']]],
['1.3','The coordinator runs four regional searches one after another, though none depends on another. How do you make them run in parallel?',[
 ['Have the coordinator emit all four subagent (Task) calls in a single response.','Calls emitted together run in parallel.'],
 ['Spawn one per turn, as quickly as possible.','Still sequential across turns.'],
 ['Merge the four regions into one subagent.','Loses focus and parallelism.'],
 ['Increase max_tokens.','Unrelated to parallelism.']]],
['1.3','The synthesis subagent writes reports that miss findings the search and analysis subagents produced. What is wrong?',[
 ['The coordinator must pass those findings directly in the synthesis subagent’s prompt.','Subagents do not inherit the coordinator’s context.'],
 ['The synthesis subagent needs web search access.','It needs the findings, not more searching.'],
 ['The subagents should share a memory store automatically.','They do not; context must be passed explicitly.'],
 ['Synthesis should run before analysis.','Order is not the issue.']]],
['5.6','Two credible sources give different figures for the same market size. What should the report do?',[
 ['Show both values with their sources, and mark the figure as contested.','Preserves provenance and lets the reader judge.'],
 ['Use the larger, more recent-sounding figure.','Arbitrary choice that hides the conflict.'],
 ['Average the two.','Produces a number neither source reported.'],
 ['Leave the figure out.','Drops information the reader needs.']]],
['5.6','A report says sales "fell" because one source reports 2024 and another 2026, but it never states the years. How do you prevent this?',[
 ['Require subagents to include publication or data-collection dates in their structured output.','Time differences are not mistaken for contradictions.'],
 ['Tell synthesis to prefer newer sources.','Still cannot tell which is newer without dates.'],
 ['Only search for sources from this year.','Excludes useful history.'],
 ['Ask synthesis to avoid comparisons.','Removes the analysis instead of fixing it.']]],
['2.3','The synthesis agent sometimes launches its own web searches, duplicating the search agent and wandering off-topic. What should you change?',[
 ['Restrict the synthesis agent’s tools to what its role needs.','Agents misuse tools outside their speciality.'],
 ['Tell the synthesis agent not to search.','A prompt rule; still possible to break.'],
 ['Give every agent every tool, for flexibility.','Causes exactly this problem.'],
 ['Remove the search agent.','Throws away the specialist.']]],
['1.2','Users ask a mix of quick factual questions and broad research questions. Every request runs the full five-agent pipeline. What is the better design?',[
 ['Let the coordinator assess each query and invoke only the subagents it needs.','Dynamic selection avoids waste on simple queries.'],
 ['Always run the full pipeline for consistency.','Slow and costly for simple questions.'],
 ['Build two separate systems.','Duplicates what a coordinator should decide.'],
 ['Ask users to choose the pipeline.','Pushes an architecture decision onto users.']]],
['5.3','A subagent fails partway through. Which TWO should its error report to the coordinator include?',[
 ['The failure type and what it attempted (for example the query).','Lets the coordinator decide whether and how to retry.'],
 ['Any partial results it gathered.','Work done is not thrown away.'],
 ['The raw stack trace only.','Low-level detail without the context needed to recover.'],
 ['A generic "search unavailable" message.','Hides the information the coordinator needs.']],2]
]},
{n:3,set:'B',qs:[
['1.2','The first report draft has thin coverage of two subtopics. What should the coordinator do?',[
 ['Evaluate the draft for gaps, send targeted queries to search and analysis, then re-run synthesis.','An iterative refinement loop until coverage is good enough.'],
 ['Publish it with a note that coverage is uneven.','Accepts a gap the system could close.'],
 ['Rerun the whole pipeline from scratch.','Wastes the good work already done.'],
 ['Ask synthesis to write more about those subtopics.','Synthesis has no new evidence to write from.']]],
['1.2','Two search subagents keep returning the same sources. How should the coordinator split the work?',[
 ['Give each a distinct subtopic or source type.','Partitioned scope minimises duplication.'],
 ['Give both the same brief and deduplicate later.','Wastes half the searching.'],
 ['Use one search subagent only.','Loses parallel coverage.'],
 ['Randomise their search wording.','Does not reliably separate their scope.']]],
['1.3','The coordinator’s prompt tells subagents exactly which five searches to run, in order. Results are rigid and miss obvious leads. What should it say instead?',[
 ['State the research goal and quality criteria, and let subagents choose their steps.','Goals and criteria enable adaptation.'],
 ['Add more steps so nothing is missed.','More procedure, less adaptability.'],
 ['Remove instructions entirely.','No criteria means unpredictable quality.'],
 ['Ask subagents to follow the steps more strictly.','Makes the rigidity worse.']]],
['5.3','Two of six sources were unavailable during a run. How should the final report reflect this?',[
 ['Add coverage notes showing which findings are well supported and which areas have gaps.','Readers know how much to trust each section.'],
 ['Leave it out; the report is still useful.','Hides a limitation the reader should know.'],
 ['Fail the whole run.','Discards good partial results.'],
 ['Fill the gaps from the model’s general knowledge.','Unsourced claims in a cited report.']]],
['5.1','The synthesis agent receives 12 long subagent reports and consistently overlooks findings from the middle ones. What helps most?',[
 ['Put a key-findings summary at the start, with clear section headers for the detail.','Counters the lost-in-the-middle effect.'],
 ['Concatenate the reports in random order.','Moves the problem around.'],
 ['Use a bigger context window.','Positional effects remain.'],
 ['Ask synthesis to read carefully.','A request, not a structural fix.']]],
['5.1','The synthesis agent has a small context budget, but upstream agents send long prose including their reasoning. What should change?',[
 ['Have upstream agents return structured data: key facts, citations and relevance scores.','Compact, attributable input for the downstream agent.'],
 ['Let synthesis truncate whatever does not fit.','Arbitrary loss of findings.'],
 ['Summarise everything into one paragraph first.','Loses detail and sources.'],
 ['Remove citations to save space.','Breaks provenance.']]],
['5.6','Citations disappear between the analysis step and the final report. What design keeps them?',[
 ['Structured claim–source mappings that each step must carry through and merge.','Attribution survives summarisation.'],
 ['Ask synthesis to add citations at the end.','It may not know which source supports which claim.'],
 ['Put all sources in a bibliography only.','Loses which claim came from where.'],
 ['Only allow one source per topic.','Throws away corroboration.']]],
['5.4','A long research run crashes after three of five subagents have finished. How should the system resume?',[
 ['Each agent exports its state to a known place; the coordinator loads a manifest on restart and passes it to the agents.','Structured state makes crash recovery reliable.'],
 ['Restart everything from the beginning.','Repeats completed work.'],
 ['Resume the coordinator and hope it remembers.','In-memory context is gone after a crash.'],
 ['Ask the user what had already been done.','The system should know its own state.']]]
]},

/* ───────────── Scenario 4: Developer productivity ───────────── */
{n:4,set:'A',qs:[
['2.5','An engineer asks: "Where is calculateDiscount called?" Which built-in tool should the agent reach for first?',[
 ['Grep, searching file contents for the function name.','Grep is for content search.'],
 ['Glob with **/*.ts','Finds files by name, not by what they contain.'],
 ['Read every file in src/','Slow and floods the context.'],
 ['Bash running ls -R','Lists files, does not find callers.']]],
['2.5','You need every component test file in the repo, wherever it lives. Which tool fits?',[
 ['Glob with **/*.test.tsx','Glob matches file paths by pattern.'],
 ['Grep for "describe("','Content search; also matches non-test files.'],
 ['Read the test folder','Tests are spread across folders.'],
 ['Edit with a wildcard','Edit modifies files; it does not find them.']]],
['2.5','Edit fails because the text you want to replace appears in several places in the file. What is the reliable fallback?',[
 ['Read the whole file, then Write the corrected version.','Avoids the non-unique anchor problem.'],
 ['Retry Edit with the same text.','Fails the same way.'],
 ['Use Bash with sed on all matches.','May change places you did not mean to.'],
 ['Edit the first occurrence and hope.','Edit refuses ambiguous matches for good reason.']]],
['2.5','An engineer asks how the checkout flow works in an unfamiliar service. What exploration strategy is best?',[
 ['Grep for the entry point, then Read and follow imports to trace the flow.','Builds understanding incrementally.'],
 ['Read every file first, then answer.','Wastes context on irrelevant code.'],
 ['Answer from typical checkout patterns.','Generic guesses, not this codebase.'],
 ['Glob all files and summarise their names.','Names alone do not explain the flow.']]],
['2.4','The team wants a shared GitHub MCP server in everyone’s Claude Code, without anyone’s token in git. What do you configure?',[
 ['A project .mcp.json that references the token as ${GITHUB_TOKEN}.','Shared config with environment-variable expansion.'],
 ['A project .mcp.json with a bot token pasted in.','Commits a secret.'],
 ['Each developer adds it to ~/.claude.json.','Not shared, and drifts.'],
 ['Describe the server in CLAUDE.md.','Instructions do not configure a server.']]],
['2.4','An MCP server offers a powerful code-search tool, yet the agent keeps using Grep instead. What is the first thing to fix?',[
 ['Improve the MCP tool’s description to explain what it can do and what it returns.','The agent picks tools by their descriptions.'],
 ['Remove Grep from the agent.','Loses a useful tool.'],
 ['Tell the agent to always use the MCP tool.','A blanket rule ignores cases where Grep is right.'],
 ['Rename Grep.','Built-in tool names are not yours to change.']]],
['2.4','The team needs Claude to work with Jira tickets. What is the sensible starting point?',[
 ['Use an existing community Jira MCP server; keep custom servers for team-specific workflows.','Do not rebuild standard integrations.'],
 ['Build a custom Jira MCP server from scratch.','Effort spent on a solved problem.'],
 ['Have Claude call the Jira API with Bash and curl.','Fragile and hard to share.'],
 ['Paste exported tickets into CLAUDE.md.','Stale immediately.']]],
['2.4','Which TWO statements about MCP servers in Claude Code are true?',[
 ['Tools from every configured server are available at the same time.','All servers are discovered at connection time.'],
 ['Personal or experimental servers belong in the user-scoped ~/.claude.json.','Project scope is for shared team tools.'],
 ['Only one MCP server can be active per session.','Multiple servers work together.'],
 ['Tokens should be written into .mcp.json so CI can use them.','Use ${ENV} expansion; never commit secrets.']],2]
]},
{n:4,set:'B',qs:[
['5.4','Two hours into exploring a legacy system, the agent starts answering with "typical patterns" instead of the specific classes it found earlier. What helps?',[
 ['Have it record key findings in a scratchpad file and refer back to it.','Findings persist across context limits.'],
 ['Keep going; it will recover.','Context degradation gets worse, not better.'],
 ['Ask it to try harder to remember.','Memory is limited by the context, not effort.'],
 ['Restart without saving anything.','Loses two hours of findings.']]],
['5.4','The context is full of verbose discovery output, but you are mid-task and want to keep going. Which command helps?',[
 ['/compact, to condense the conversation.','Reduces context use during long exploration.'],
 ['/memory','Shows loaded memory files; does not free context.'],
 ['/clear','Clears everything, including what you need.'],
 ['/init','Creates a CLAUDE.md; unrelated.']]],
['1.6','The request is: "Add comprehensive tests to this legacy codebase." How should the agent break this down?',[
 ['Map the structure, find the high-impact areas, then follow a prioritised plan that adapts as dependencies appear.','Open-ended tasks need adaptive decomposition.'],
 ['Write tests file by file in alphabetical order.','Ignores where tests matter most.'],
 ['Write one huge test file covering everything.','Unmaintainable and shallow.'],
 ['Ask the user to list every function to test.','The agent can discover this.']]],
['1.7','Yesterday you ran a long investigation session called "auth-audit". Today you want to continue it. What do you run?',[
 ['claude --resume auth-audit','Resumes the named session with its context.'],
 ['claude -p "continue auth-audit"','Starts a new, non-interactive run.'],
 ['claude and paste yesterday’s notes','Works, but loses the session’s context.'],
 ['claude --permission-mode plan','Plan mode does not restore a session.']]],
['1.7','You resume a session, but three files it analysed have since been refactored. What should you do?',[
 ['Tell the session which files changed so it re-analyses just those.','Targeted re-analysis instead of full re-exploration.'],
 ['Say nothing; it will notice.','It may reason from stale reads.'],
 ['Start from scratch and re-explore everything.','Wasteful when most context is valid.'],
 ['Delete the changed files from the conversation.','Not possible, and not useful.']]],
['1.7','Most tool results in an old session are stale after a large merge. What is more reliable than resuming it?',[
 ['Start a new session and give it a structured summary of what still holds.','Fresh context without stale results.'],
 ['Resume and ask it to ignore old results.','Stale results still shape its reasoning.'],
 ['Resume and run /compact.','Compaction keeps stale conclusions.'],
 ['Fork the old session.','Forks inherit the stale context.']]],
['1.7','From one shared analysis of a codebase, you want to compare two refactoring approaches without them influencing each other. What do you use?',[
 ['fork_session, creating two branches from the shared baseline.','Independent branches with the same starting analysis.'],
 ['Run both approaches in one session, one after the other.','The second is influenced by the first.'],
 ['Two brand-new sessions with no analysis.','Repeats the shared analysis twice.'],
 ['Plan mode with two plans.','Plans share one context.']]],
['2.5','A utility is re-exported under different names through several wrapper modules. How do you find every place it is used?',[
 ['First find all the names it is exported as, then Grep for each name.','Traces usage through the wrappers.'],
 ['Grep once for the original name.','Misses the aliases.'],
 ['Read every wrapper file.','Finds the aliases but not where they are used.'],
 ['Glob for files containing "util".','File names do not show usage.']]]
]},

/* ───────────── Scenario 5: Claude Code for CI ───────────── */
{n:5,set:'A',qs:[
['3.6','You want Claude Code’s review findings posted as inline PR comments by a script. What gives the script reliably parseable output?',[
 ['--output-format json together with --json-schema describing the findings.','Machine-readable output in a fixed shape.'],
 ['Ask in the prompt for JSON.','A request, not a guarantee.'],
 ['Parse the plain-text output with regular expressions.','Fragile.'],
 ['--verbose','More logging, not structure.']]],
['3.6','After a developer pushes fixes, the re-run review repeats comments that were already addressed. What should change?',[
 ['Include the earlier findings and ask Claude to report only new or still-unaddressed issues.','Avoids duplicate comments.'],
 ['Delete all previous comments before each run.','Loses the review history.'],
 ['Review only the latest commit.','May miss issues that remain from earlier.'],
 ['Run the review once per PR only.','No feedback on fixes.']]],
['3.6','Generated tests keep duplicating scenarios that already exist in the suite. What fixes it?',[
 ['Provide the existing test files in context.','Claude can see what is already covered.'],
 ['Ask for "new" tests in the prompt.','It cannot know what is new without seeing the suite.'],
 ['Generate fewer tests.','Fewer duplicates, also fewer useful tests.'],
 ['Delete duplicates afterwards by hand.','Treats the symptom.']]],
['3.6','The same Claude session that generated a change also reviews it, and rarely finds problems. Why, and what should you do?',[
 ['It keeps its own reasoning context, so it is unlikely to question itself; use an independent review instance.','A fresh instance has no reasoning to defend.'],
 ['The prompt is too short; ask it to review harder.','Instructions do not remove the bias.'],
 ['Enable extended thinking for the review.','Still the same context and reasoning.'],
 ['Review the change twice in the same session.','Same blind spots twice.']]],
['4.1','Developers ignore the review bot because of false positives. The prompt already says "only report high-confidence findings". What works better?',[
 ['Specific criteria: which categories to report (bugs, security) and which to skip (style, local patterns).','Categorical criteria improve precision; confidence wording does not.'],
 ['Change it to "be very conservative".','Same vague instruction.'],
 ['Raise the confidence threshold to 95%.','Self-reported confidence is poorly calibrated.'],
 ['Limit each review to three comments.','Hides real bugs along with noise.']]],
['4.1','One category, comment-accuracy findings, is mostly false positives and is hurting trust in the accurate categories. What is the pragmatic step?',[
 ['Temporarily turn that category off while you improve its criteria.','Restores trust without losing the good categories.'],
 ['Keep it on; developers can ignore it.','Erodes trust in every finding.'],
 ['Turn off the whole review bot.','Loses the valuable findings too.'],
 ['Mark those findings as low priority.','Still noise.']]],
['4.2','Findings come back in inconsistent shapes: some have a fix, some a line number, some neither. What helps most?',[
 ['Few-shot examples showing the exact format: location, issue, severity, suggested fix.','Examples are the most effective way to get consistent format.'],
 ['A longer description of the format.','Detailed instructions alone are often followed inconsistently.'],
 ['Post-process to fill in missing fields.','Cannot invent the missing content.'],
 ['Lower the temperature.','Less variation, not the right format.']]],
['3.6','Which TWO belong in the project’s CLAUDE.md for CI-run reviews and test generation?',[
 ['Testing standards and the available fixtures.','Improves generated tests and reduces low-value ones.'],
 ['Review criteria: what to report and what to skip.','Gives CI runs the project context they need.'],
 ['The Anthropic API key for the pipeline.','Secrets go in CI secrets, never in files.'],
 ['Instructions specific to one pull request.','Belongs in that run’s prompt.']],2]
]},
{n:5,set:'B',qs:[
['4.1','The bot labels similar issues "high" in one PR and "low" in another. How do you get consistent severity?',[
 ['Define each severity level with explicit criteria and a concrete code example.','Clear, example-backed definitions make classification consistent.'],
 ['Ask the model to be consistent.','A request without a standard.'],
 ['Drop severity from the output.','Loses useful prioritisation.'],
 ['Average the severity across three runs.','Averages an undefined scale.']]],
['4.4','Developers dismiss many findings, but you cannot tell which kinds. What should you add to each finding?',[
 ['A detected_pattern field naming the code construct that triggered it.','Lets you analyse which patterns get dismissed.'],
 ['A free-text "reasoning" paragraph.','Hard to aggregate.'],
 ['A random id.','Identifies findings, not patterns.'],
 ['The reviewer’s confidence from 1 to 10.','Not what you need to group dismissals.']]],
['4.6','You want reviewers to spend attention where findings are least certain. What can the review pass add?',[
 ['A self-reported confidence alongside each finding, used to route review attention.','Supports calibrated routing in a verification pass.'],
 ['Only findings it is sure about.','Drops uncertain but real issues.'],
 ['A single confidence for the whole PR.','Too coarse for routing individual findings.'],
 ['Nothing; humans should review everything equally.','Wastes limited reviewer time.']]],
['4.5','Which workload suits the Message Batches API?',[
 ['A weekly security audit across all repositories, reviewed on Monday.','Latency-tolerant, so the 50% saving is worth it.'],
 ['A pre-merge check developers wait for.','Blocking: up to 24 hours is not acceptable.'],
 ['An interactive review in a pairing session.','Needs immediate answers.'],
 ['A job that calls a tool mid-request.','Batches do not support multi-turn tool calling.']]],
['4.5','Documents arrive continuously and results are promised within 30 hours. A batch can take up to 24 hours to process. How often should you submit batches?',[
 ['About every 4 hours, which leaves a margin within the 6 hours of slack.','Waiting time plus 24h processing must stay under 30h.'],
 ['Once a day.','A document could wait 24h, then take 24h: 48h total.'],
 ['Every 12 hours.','Up to 36h in the worst case.'],
 ['Once a week.','Far outside the SLA.']]],
['1.6','Every PR gets the same review aspects: security, then performance, then style. Which pattern fits?',[
 ['Prompt chaining: a fixed sequence of focused passes.','Predictable multi-aspect reviews suit a fixed pipeline.'],
 ['Dynamic decomposition decided per PR.','Adds unpredictability where none is needed.'],
 ['One pass asking for everything at once.','Attention is spread thin.'],
 ['Random order each time.','No benefit, harder to debug.']]],
['4.2','The bot flags a safe, intentional pattern in your codebase as a bug. You want it to stop without hard-coding every case. What do you add?',[
 ['Few-shot examples contrasting the acceptable pattern with a genuine issue.','Teaches the distinction so it generalises.'],
 ['A rule listing every safe file.','Brittle, and does not generalise.'],
 ['"Ignore this pattern" in capitals.','Too blunt; may hide real issues.'],
 ['Disable the bug category.','Loses real bug findings.']]],
['3.6','CI reviews ignore conventions that developers’ local Claude Code sessions follow. Those conventions live in each developer’s ~/.claude/CLAUDE.md. What is the fix?',[
 ['Move the conventions into the project CLAUDE.md, which CI-run Claude Code reads.','The project file is what CI sees.'],
 ['Copy a developer’s home directory into the CI runner.','Fragile and personal.'],
 ['Paste the conventions into the CI prompt.','Duplicates and drifts from the source of truth.'],
 ['Run reviews on developer laptops instead.','Defeats the purpose of CI.']]]
]},

/* ───────────── Scenario 6: Structured data extraction ───────────── */
{n:6,set:'A',qs:[
['4.3','Your extraction prompt says "respond with JSON". About 3% of responses fail to parse. What is the most reliable fix?',[
 ['Define an extraction tool whose input schema is your JSON schema, and read the tool_use input.','Schema-compliant structured output eliminates syntax errors.'],
 ['Add "valid JSON only" in capitals.','Still a request.'],
 ['Retry whenever parsing fails.','Treats the symptom and adds cost.'],
 ['Repair the JSON with a regex.','Fragile.']]],
['4.3','Documents could be invoices, receipts or contracts, each with its own extraction tool. Sometimes the model replies in text instead of calling any tool. What setting fixes it?',[
 ['tool_choice: "any", so it must call one of the tools but can pick which.','Guarantees structured output when the type is unknown.'],
 ['tool_choice: "auto"','The default, which allows text replies.'],
 ['Force the invoice tool every time.','Wrong for receipts and contracts.'],
 ['Remove the text option from the prompt.','There is no such option to remove.']]],
['4.3','extract_metadata must run before any enrichment tool. How do you guarantee that?',[
 ['Force it with tool_choice {"type": "tool", "name": "extract_metadata"}, then continue in later turns.','Forced selection makes that call happen first.'],
 ['Put it first in the tools list.','Order does not force a call.'],
 ['Say "call extract_metadata first" in the prompt.','Probabilistic.'],
 ['Merge all the tools into one.','Loses the separate steps.']]],
['4.3','Expense categories keep growing, and new ones are forced into the wrong existing category. What schema design helps?',[
 ['An enum that includes "other", plus a free-text detail field.','Extensible without forcing a bad fit.'],
 ['A free-text category field.','Loses consistency for known categories.'],
 ['Add every possible category now.','The list never ends.'],
 ['Make the category required with no "other" option.','Forces wrong answers.']]],
['4.4','Validation finds that the extracted line items do not sum to the total. What should the retry request include?',[
 ['The original document, the failed extraction and the specific validation error.','Gives the model what it needs to self-correct.'],
 ['Only "try again".','No guidance on what was wrong.'],
 ['The document only, as a fresh attempt.','Likely repeats the same mistake.'],
 ['The error only, without the document.','The model cannot check the source.']]],
['4.4','A required "contract value" is not in the document; it only exists in an annex you were not given. Retries keep failing. What is true?',[
 ['Retrying will not help when the information is absent; make the field nullable or get the annex.','Retries fix format errors, not missing data.'],
 ['More retries with stronger wording will get it.','Pressure leads to invented values.'],
 ['Lower the temperature and retry.','The data still is not there.'],
 ['Use a bigger model.','Cannot read what was not provided.']]],
['4.4','How can the extraction itself flag invoices whose numbers do not add up?',[
 ['Extract calculated_total alongside stated_total, and add a conflict_detected flag.','Makes discrepancies explicit for routing.'],
 ['Only extract the stated total.','Hides the discrepancy.'],
 ['Have the model fix the numbers silently.','Changes source data without anyone knowing.'],
 ['Reject any invoice with rounding.','Too blunt; most are fine.']]],
['4.3','A strict JSON schema enforced through tool use eliminates which TWO kinds of error?',[
 ['JSON syntax errors.','The output is always valid JSON.'],
 ['Missing required fields and wrong value types.','The shape is enforced.'],
 ['Line items that do not sum to the total.','Semantic: needs validation.'],
 ['A correct value placed in the wrong field.','Semantic: needs validation.']],2]
]},
{n:6,set:'B',qs:[
['5.5','Overall extraction accuracy is 97%, and the team wants to stop human review. What should you check first?',[
 ['Accuracy by document type and by field.','An aggregate can hide a weak segment.'],
 ['Whether 97% beats last month.','Trend, not segment risk.'],
 ['The model’s average confidence.','Self-reported and uncalibrated.'],
 ['Nothing; 97% is high enough.','The 3% may all be one critical field.']]],
['5.5','How do you keep measuring error rates on extractions marked high-confidence and no longer reviewed?',[
 ['Stratified random sampling of high-confidence extractions for human review.','Measures error rates and catches new error patterns.'],
 ['Review only low-confidence items.','Never checks the high-confidence ones.'],
 ['Wait for downstream complaints.','Late and incomplete.'],
 ['Re-run extraction twice and compare.','Agreement is not accuracy.']]],
['5.5','You want to send only uncertain fields to reviewers. What makes field-level confidence usable for this?',[
 ['Calibrating the thresholds against a labelled validation set.','Turns raw confidence into a reliable routing signal.'],
 ['Using the model’s raw confidence as is.','Often poorly calibrated.'],
 ['One confidence for the whole document.','Too coarse for field routing.'],
 ['Asking the model to be honest about confidence.','A request, not calibration.']]],
['4.5','Of 10,000 batch requests, 120 failed, many because the documents exceeded context limits. What do you do?',[
 ['Resubmit only the failed requests, identified by custom_id, splitting the oversized documents into chunks.','Targeted fix, no repeated cost.'],
 ['Resubmit the whole batch.','Pays again for 9,880 successes.'],
 ['Retry the 120 unchanged.','The oversized ones fail again.'],
 ['Drop them.','Loses data.']]],
['4.5','Before submitting 50,000 documents as a batch, what reduces costly resubmissions?',[
 ['Refine the prompt on a representative sample until first-pass results are good.','Maximises the first-pass success rate.'],
 ['Submit everything and fix failures afterwards.','Expensive iteration at scale.'],
 ['Split it into 50 batches without testing.','Same failures, 50 times.'],
 ['Use the largest model for safety.','Does not fix prompt problems.']]],
['4.5','Each extraction needs to call a currency-rate tool partway through. Why does this not fit a single batch request?',[
 ['The Batches API does not support multi-turn tool calling inside one request.','Tools cannot be executed mid-request; restructure or use the synchronous API.'],
 ['Batches cannot use JSON schemas.','They can.'],
 ['Batches cannot exceed 1,000 requests.','Not the limitation here.'],
 ['Batch results arrive in random order.','custom_id handles ordering.']]],
['4.2','The model returns null for a required field on documents laid out differently from your examples. What helps most?',[
 ['Few-shot examples showing correct extraction from varied layouts.','Teaches it to find fields in different structures.'],
 ['Make the field optional.','Hides a field that is actually present.'],
 ['Retry until a value appears.','Encourages invented values.'],
 ['Pre-convert every document to one template.','Costly and brittle.']]],
['4.3','Dates appear as "03/04/26", "4 March 2026" and "2026-03-04", and the schema only requires a string. Outputs are inconsistent. What should you add?',[
 ['Format normalisation rules in the prompt (for example ISO 8601), alongside the schema.','The schema enforces shape; the prompt defines normalisation.'],
 ['A stricter schema alone.','Shape is not format semantics.'],
 ['Post-process with a date guesser.','"03/04/26" is ambiguous without rules.'],
 ['Leave dates as written.','Downstream systems then guess.']]]
]}
];
