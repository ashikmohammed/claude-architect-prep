/* Practice sets C and D: two more original sets of 8 per scenario (96 questions).
   Written for this project against the task statements in Anthropic's "Claude Certified
   Architect – Foundations Exam Guide" (v1.0, July 2026), weighted toward D1 (agentic
   architecture), the largest domain on the exam. None is copied from any source.
   Format: [taskStatement, stem, [[option, why], ...], k]; the first k options are correct. */
window.PS.push(
/* ───────────── Scenario 1: Customer support resolution agent ───────────── */
{n:1,set:'C',qs:[
['1.1','Your loop appends the tool_result message after running lookup_order, but forgets to append the assistant message that contained the tool_use. What happens, and what is the fix?',[
 ['The request is rejected or misread because the tool_result has no matching tool_use before it; append the assistant’s full content first, then the tool_result.','History must show the assistant’s tool_use, then your tool_result with the same id.'],
 ['Nothing; the API keeps the assistant message for you.','The API is stateless: you send the whole history every time.'],
 ['Only the tool_use_id needs fixing; set it to a new random id.','A random id matches nothing; the pairing needs the original message.'],
 ['Move the tool result into the system prompt instead.','The system prompt is not where tool results go, and the turn is still broken.']]],
['1.4','A customer asks to refund an order that belongs to their partner’s account. Policy says only the account holder can request refunds. Where should this be enforced?',[
 ['In code: process_refund (or a PreToolUse hook) checks that the order’s customer matches the verified customer and refuses with a clear reason if not.','An ownership rule about money must hold every time, so it lives in code.'],
 ['In the system prompt: “Only refund orders that belong to the customer.”','Usually followed, but a prompt cannot guarantee it.'],
 ['Let the model judge whether the relationship makes it acceptable.','Policy says no; judgement here creates inconsistent outcomes.'],
 ['Ask the customer to confirm the order is theirs.','The customer’s word is not verification.']]],
['1.5','Compliance needs an audit record of every attempted refund, including the ones your hook blocks. Where should the logging go?',[
 ['In the PreToolUse hook, recording each attempt and its decision, since blocked calls never run and never reach PostToolUse.','Only the pre-call hook sees every attempt, allowed or denied.'],
 ['In a PostToolUse hook on process_refund.','Denied calls never execute, so they never reach PostToolUse.'],
 ['In the system prompt: “log every refund attempt”.','The model cannot reliably write audit logs; this is a job for code.'],
 ['In the final reply to the customer.','Not an audit trail, and misses blocked attempts entirely.']]],
['1.5','Which TWO are good jobs for a PreToolUse hook in the support agent?',[
 ['Blocking process_refund calls above the policy limit, with a reason that points to escalate_to_human.','Pre-call hooks enforce hard rules before anything happens.'],
 ['Rejecting malformed arguments, for example an order ID in the wrong format, with a message saying the expected format.','Catching bad input before the call saves a failed call and tells the model how to fix it.'],
 ['Trimming a 40-field lookup_order result down to the 5 fields that matter.','That changes a result, which is a PostToolUse job.'],
 ['Making the agent’s replies sound friendlier.','Tone belongs in the prompt; hooks act on tool calls.']],2],
['2.1','escalate_to_human gets called for simple questions the agent could answer. Its description says “Escalates to a human agent.” What should you change?',[
 ['State in the description when to use it (policy gaps, explicit requests for a human, no progress) and when not to, with a short example of each.','Clear use and do-not-use criteria in the description steer selection.'],
 ['Rename it to escalate_only_if_necessary.','A name alone carries little of the needed detail.'],
 ['Remove the tool and let customers email support.','Loses a necessary path for real escalations.'],
 ['Add a delay before the tool runs.','Does not change when the model chooses it.']]],
['2.2','The payment API behind process_refund fails briefly a few times an hour. Where should the first retries happen?',[
 ['Inside the tool: retry a couple of times with backoff, and return a structured, retryable error only if it still fails.','Transient blips are handled close to the source, without involving the model.'],
 ['In the model: tell it to call the tool again whenever anything fails.','Wastes turns and may retry errors that will never succeed.'],
 ['Nowhere: report the failure to the customer straight away.','Gives up on errors that would succeed seconds later.'],
 ['In the customer’s next message: ask them to try again.','Pushes a system problem onto the customer.']]],
['5.1','A long conversation has been summarised to save space. Which TWO should be kept word for word in a persistent “case facts” block outside the summary?',[
 ['Order numbers, amounts and dates.','Exact values get blurred by summaries but decide the outcome.'],
 ['What the customer wants, and anything the agent has already promised.','The goal and commitments must survive every summary.'],
 ['The agent’s greeting and small talk.','Adds nothing to the case.'],
 ['Every raw tool result in full.','Bloats context; keep the facts drawn from them.']],2],
['5.2','The refund policy allows exceptions beyond 30 days “at a manager’s discretion”. A customer asks about an item reported 45 days after delivery. What should the agent do?',[
 ['Escalate to a human with a structured summary, because the policy reserves this decision for a manager.','The agent does not hold the discretion the policy describes.'],
 ['Approve the refund, since exceptions are allowed.','The exception is the manager’s call, not the agent’s.'],
 ['Refuse, since 45 days is over the limit.','Ignores the exception path the policy provides.'],
 ['Offer a partial refund as a compromise.','Invents an outcome the policy does not grant.']]]
]},
{n:1,set:'D',qs:[
['1.1','lookup_order throws an exception inside your agent loop. What should your code do?',[
 ['Catch it and return a tool_result with is_error set and a useful message, then continue the loop so Claude can decide what to do.','Errors are information for the model, not a reason to crash the conversation.'],
 ['Let the exception end the conversation.','The customer gets nothing, and Claude never gets to adapt.'],
 ['Skip the tool_result and send the next request.','Every tool_use needs a tool_result, or the turn is invalid.'],
 ['Retry silently forever until it succeeds.','Can hang the conversation on a failure that will not clear.']]],
['1.4','Policy limits each customer to $1,000 in refunds per 30 days, across every conversation. Where should this be tracked?',[
 ['In the backend: the refund service sums the customer’s refunds over 30 days and refuses anything over the limit.','A limit across sessions needs a store that sees every session.'],
 ['In the conversation’s session state.','Resets with each new conversation, so the limit is easy to bypass.'],
 ['In the system prompt, with the rule spelled out.','The model cannot see past conversations, and the prompt guarantees nothing.'],
 ['By asking the customer how much they have been refunded recently.','Not a reliable source for a financial control.']]],
['1.4','A human approves an escalated refund of $640 and adds a note. How should the decision get back to the agent so it can finish the conversation?',[
 ['As structured data (decision, approved amount, notes) added to the session state or conversation, which the agent then acts on.','Clear, structured input lets the agent continue accurately.'],
 ['The human edits the agent’s system prompt.','Mixes case data into instructions and affects other conversations.'],
 ['The agent guesses from the customer’s next message.','The decision may never be stated there.'],
 ['Start a new conversation without the history.','Loses the context the agent needs to finish.']]],
['1.5','Your refund-limit PreToolUse hook crashes on input it did not expect. How should it behave?',[
 ['Catch errors and deny the call with a clear reason, failing closed because the hook guards money.','For a safety check, an error should block, not wave the action through.'],
 ['Allow the call when the hook errors, so customers are not held up.','Failing open lets exactly the risky calls through.'],
 ['Let the exception crash the session.','Breaks the conversation without explaining anything.'],
 ['Ignore the hook result and log a warning.','The check might as well not exist.']]],
['2.1','lookup_order takes one parameter, query, described as “search text”. The model passes customer names, emails and order IDs into it. What is the better interface?',[
 ['Typed parameters with clear descriptions, for example order_id with its format, or separate tools for different lookups.','A precise schema tells the model exactly what to pass.'],
 ['Keep query and parse whatever arrives on the server.','Ambiguous input leads to wrong matches.'],
 ['Add “use order IDs” to the system prompt.','Weaker than a schema that says so.'],
 ['Accept any input and return the first match.','Guessing can expose the wrong customer’s order.']]],
['2.3','You split support into a triage agent and a refund agent. How should their tools be assigned?',[
 ['Triage gets read-only lookups and a handoff tool; only the refund agent gets process_refund.','Least privilege: each role has only what it needs.'],
 ['Both get every tool, for flexibility.','Triage could issue refunds, which is exactly what you want to avoid.'],
 ['Triage gets process_refund so it can resolve quickly.','Gives the wrong role the riskiest tool.'],
 ['Neither gets tools; they work from the prompt alone.','They cannot look anything up.']]],
['2.4','The agent connects to two MCP servers, orders and crm, and both expose a tool called search. How are they told apart?',[
 ['Tools are namespaced by server (mcp__orders__search and mcp__crm__search); their descriptions should also make the difference clear.','The names separate them; good descriptions help the model choose.'],
 ['They clash, so only one server can be connected.','Namespacing allows both.'],
 ['The model picks at random.','It chooses by name and description.'],
 ['You must rename one server’s tool in its source code.','Not needed, though clearer descriptions help.']]],
['5.2','The agent escalates 40% of conversations, many of which it could have resolved. What is the best first step?',[
 ['Review escalated cases against explicit criteria and add examples of when to resolve and when to escalate.','Clear criteria with examples correct the over-escalation.'],
 ['Remove escalate_to_human for a week.','Blocks the cases that do need a human.'],
 ['Tell the agent to escalate less.','Vague; gives the agent nothing to apply.'],
 ['Escalate only when the customer is angry.','Sentiment is a poor proxy for need.']]]
]},
/* ───────────── Scenario 2: Code generation with Claude Code ───────────── */
{n:2,set:'C',qs:[
['3.1','You put billing conventions in packages/billing/CLAUDE.md. When does Claude Code use them?',[
 ['When it works with files in packages/billing; CLAUDE.md files in subdirectories load on demand, while the root one loads at the start.','Subdirectory memory comes in when that part of the tree is in play.'],
 ['At the start of every session, like the root CLAUDE.md.','Subdirectory files are loaded on demand, not up front.'],
 ['Never; only the root CLAUDE.md is read.','Subdirectory CLAUDE.md files are read.'],
 ['Only if you import it from a skill.','No import is needed.']]],
['3.2','Running /fix-issue 482 should put the issue number into the skill’s instructions. How?',[
 ['Use $ARGUMENTS in SKILL.md where the issue number should appear.','Arguments typed after the skill name are substituted there.'],
 ['Read it from an environment variable set before each run.','Awkward and unnecessary; skills take arguments directly.'],
 ['Create one skill per issue number.','Unworkable and pointless.'],
 ['Ask Claude to remember the number from your last message.','Unreliable; arguments exist for this.']]],
['3.2','Which TWO frontmatter fields change how a skill runs?',[
 ['allowed-tools, which sets the tools the skill may use while it runs.','Scopes what the skill can do. In current Claude Code it pre-approves the listed tools; disallowed-tools blocks tools.'],
 ['context: fork, which runs the skill in its own context.','Keeps noisy work out of the main conversation.'],
 ['timeout, which stops the skill after a set time.','Not a skill frontmatter field.'],
 ['priority, which makes the skill run before others.','Not a skill field.']],2],
['3.3','React conventions should apply to .tsx files under both src/ and app/. How do you scope one rule file to both?',[
 ['List both globs in its paths frontmatter, for example src/**/*.tsx and app/**/*.tsx.','paths accepts several patterns.'],
 ['Create two identical rule files.','Duplicated rules drift apart.'],
 ['Put the rules in the root CLAUDE.md.','Loads them for every task, not just React files.'],
 ['Put a CLAUDE.md in each folder.','Duplicates the rules and misses .tsx files elsewhere.']]],
['3.4','You want Claude to analyse a module and propose changes without editing any files yet. What should you use?',[
 ['Plan mode: Claude explores read-only, then presents a plan for you to approve.','Built for analysis before any change.'],
 ['Normal mode, asking it politely not to edit.','A request is not a guarantee.'],
 ['Deny Edit and Write permanently in settings.','Over-broad: you will want edits once the plan is agreed.'],
 ['Run claude -p with the question.','Non-interactive mode is not about preventing edits.']]],
['3.5','Claude says the fix is done, but it broke two other features. What should you change in how you work with it?',[
 ['Give it a check to run, such as the test suite or a command with expected output, and have it repeat until the checks pass.','A concrete way to verify turns “done” into something tested.'],
 ['Ask it to be more careful.','Says nothing about how to check.'],
 ['Review every line yourself after each change.','Slow, when the check could be automated.'],
 ['Switch to a different model.','The missing piece is verification, not capability.']]],
['3.x','The team denies Read(./.env) in the project’s settings. A developer allows it in their user settings. What happens?',[
 ['It is still denied: deny rules take precedence over allow rules.','A deny cannot be overridden by an allow elsewhere.'],
 ['It is allowed, because user settings win.','Deny always takes precedence.'],
 ['Claude asks each time.','The deny rule applies; there is no prompt.'],
 ['The two settings cancel out and the default applies.','Settings are not cancelled; deny wins.']]],
['5.4','You paste a 5,000-line build log into the chat to find one error. What is better?',[
 ['Save the log to a file and have Claude search it for errors, or paste only the relevant part.','Keeps thousands of irrelevant lines out of the context.'],
 ['Paste it twice so Claude pays attention.','Doubles the waste.'],
 ['Paste it, then /compact straight away.','Compacting a log you never needed is the wrong fix.'],
 ['Ask Claude to memorise it for later.','It stays in context either way.']]]
]},
{n:2,set:'D',qs:[
['3.1','Several repos share a style guide at docs/style-guide.md. How can CLAUDE.md include it without copying the text?',[
 ['Import it with @docs/style-guide.md in CLAUDE.md.','Imports pull in shared files and keep one source of truth.'],
 ['Copy the guide into CLAUDE.md and update both.','Two copies drift apart.'],
 ['Turn it into a slash command developers run.','Needs a manual step each time.'],
 ['Mention its filename and hope Claude opens it.','Not loaded reliably.']]],
['3.2','A /deploy-prod skill must only ever run when a person types it, never because Claude decided to. What should you set?',[
 ['disable-model-invocation: true in the skill’s frontmatter.','Stops Claude from choosing the skill on its own.'],
 ['A description that says “use with care”.','Claude may still choose it.'],
 ['allowed-tools: none.','The skill could not do its job.'],
 ['Put the skill in your personal folder.','Changes who has it, not who can trigger it.']]],
['3.3','Why use path-scoped rules instead of putting every convention in the root CLAUDE.md?',[
 ['They load only when Claude works on matching files, so each task carries only the relevant instructions.','Less irrelevant guidance, less context used.'],
 ['Path rules override everything in CLAUDE.md.','They add to it; they do not override it.'],
 ['CLAUDE.md is ignored in large repos.','It is not.'],
 ['Rules run as code, so they are always enforced.','They are instructions, not hooks.']]],
['3.4','The plan Claude proposes misses a constraint: the public API must stay backwards compatible. What should you do?',[
 ['Tell Claude about the constraint and have it revise the plan before you approve it.','Fixing the plan is cheaper than fixing the code.'],
 ['Approve it and correct the code afterwards.','More rework, and the mistake spreads.'],
 ['Reject plan mode and edit directly.','Loses the review step that just caught a problem.'],
 ['Add the constraint to a commit message.','Too late, and not where Claude plans.']]],
['3.5','Claude keeps making the same mistake after two corrections in a long session. What tends to work best?',[
 ['/clear and start again with a better first prompt that includes what you have learned.','A context full of failed attempts keeps pulling the model back.'],
 ['Correct it a third and fourth time.','The failed attempts are still steering it.'],
 ['Use capital letters in the correction.','Emphasis does not clear the noise.'],
 ['Ask it to apologise and try again.','Changes nothing about the input.']]],
['3.x','You want to allow one extra command for yourself in this repo without changing the team’s settings. Where does it go?',[
 ['.claude/settings.local.json, which is personal and not committed.','Local project settings are for your own overrides.'],
 ['.claude/settings.json.','Shared through git with the team.'],
 ['The root CLAUDE.md.','Instructions do not grant permissions.'],
 ['A comment in the code.','Has no effect on permissions.']]],
['4.2','Claude’s commit messages vary in format despite a written rule in CLAUDE.md. What helps most?',[
 ['Add two or three real examples of commit messages in exactly the format you want.','Examples show the format more clearly than a description.'],
 ['Repeat the rule in capital letters.','Still prose; the variation remains.'],
 ['Write the commit messages yourself.','Gives up on the automation.'],
 ['Ask for shorter messages.','Length is not the problem.']]],
['5.4','The session feels sluggish and Claude is losing track of early instructions. You want to see what is filling the context. What should you run?',[
 ['/context, which shows what is using the context window.','See the cause before choosing a fix.'],
 ['/clear immediately.','May throw away work you still need.'],
 ['Restart the computer.','Unrelated to context use.'],
 ['/init again.','Regenerates CLAUDE.md; it does not show context use.']]]
]},
/* ───────────── Scenario 3: Multi-agent research system ───────────── */
{n:3,set:'C',qs:[
['1.2','Which TWO are benefits of routing all communication through the coordinator rather than letting subagents talk directly?',[
 ['One place to see and log every delegation and result.','Makes the system observable and debuggable.'],
 ['Consistent handling of errors, retries and gaps.','The coordinator applies one policy for everything.'],
 ['Subagents automatically share each other’s context.','They do not; each has its own context.'],
 ['It always uses fewer tokens.','Not guaranteed; the benefit is control.']],2],
['1.2','The coordinator’s prompt contains detailed instructions for every subagent’s job, and it is getting confused. What is a better split?',[
 ['Keep the coordinator focused on breaking down, delegating and combining; put role-specific instructions in each subagent’s definition.','Each agent carries only the instructions it needs.'],
 ['Make the coordinator’s prompt even more detailed.','Adds to the confusion.'],
 ['Remove the subagents and let the coordinator do everything.','Loses focused roles and isolated contexts.'],
 ['Give every subagent the coordinator’s full prompt.','Floods each one with irrelevant instructions.']]],
['1.2','A user uploads one PDF and asks for its key findings. The coordinator still runs web search, analysis, synthesis and report subagents in a fixed order. What should change?',[
 ['The coordinator should choose only the subagents the request needs, here document analysis and perhaps synthesis.','Pick subagents to fit the task, not a fixed pipeline.'],
 ['Always run every subagent to be safe.','Wastes time and can add irrelevant web results.'],
 ['Skip the coordinator for PDFs.','Loses control and consistency.'],
 ['Run the subagents twice for accuracy.','Doubles the waste.']]],
['1.3','Subagents return findings in different shapes, which makes combining them hard. What should the coordinator do?',[
 ['Specify the output structure in each task, for example claim, evidence, source and date for every finding.','A shared format makes results easy to combine.'],
 ['Let each subagent choose a format.','The cause of the problem.'],
 ['Reformat everything by hand afterwards.','Slow and error-prone.'],
 ['Ask for longer outputs.','Longer is not more consistent.']]],
['1.3','You need a fact-checker subagent with its own instructions and only read and search tools. How do you set it up?',[
 ['Define it as an AgentDefinition with a description, a prompt and a tools list, and make sure the coordinator is allowed to use the Agent (Task) tool.','The definition sets its role and tools; the coordinator spawns it.'],
 ['Add “act as a fact-checker sometimes” to the coordinator’s prompt.','No separate agent, context or tool scope.'],
 ['Give the coordinator the fact-checking tools instead.','Mixes roles and widens the coordinator’s tools.'],
 ['Start a second, unconnected program.','The coordinator cannot delegate to it.']]],
['1.6','A 300-page report must be checked for risks, some of which span several chapters. How should the work be divided?',[
 ['Analyse chapters in parallel subtasks, then run a separate pass that looks across chapters.','Local passes find detail; a cross-chapter pass finds what spans them.'],
 ['One prompt with all 300 pages.','Attention spreads thin and detail is missed.'],
 ['Analyse chapters only, with no cross-chapter step.','Misses the risks that span chapters.'],
 ['Read only the summary chapter.','Ignores most of the evidence.']]],
['2.2','The search tool rejects a call because the date filter is “last spring”. What should the error say?',[
 ['What was invalid and the expected format, for example “date_from must be YYYY-MM-DD”, so the model can fix the call.','A specific, actionable error lets the agent correct itself.'],
 ['“Invalid request.”','Gives the model nothing to fix.'],
 ['Nothing: return an empty result.','Looks like “no results” and misleads.'],
 ['A full stack trace.','Noise, not guidance.']]],
['5.6','The synthesis step paraphrases claims until they no longer match what the sources said. What design keeps them faithful?',[
 ['Carry the exact quote or excerpt, with its location, alongside each claim through to the report.','The evidence travels with the claim, so it can be checked.'],
 ['Ask synthesis to “stay close to the sources”.','Vague; paraphrase still drifts.'],
 ['Drop citations to keep the report short.','Makes the drift impossible to spot.'],
 ['Let the report writer search again for sources.','Re-sourcing after the fact can attach the wrong ones.']]]
]},
{n:3,set:'D',qs:[
['1.2','A user asks a follow-up about one finding after the report is delivered. What should the coordinator do?',[
 ['Answer from the stored findings, and delegate new research only if the question needs information not yet gathered.','Reuse what is known; research only the gap.'],
 ['Rerun the entire research pipeline.','Slow and costly for a narrow question.'],
 ['Tell the user to start a new request.','Throws away the work already done.'],
 ['Guess, based on the report text.','Ungrounded when the evidence is available.']]],
['1.3','What does the coordinator receive back when a subagent finishes?',[
 ['The subagent’s final result, not its whole working transcript.','Subagents work in their own context and return a result, which keeps the coordinator lean.'],
 ['Every tool call and result the subagent made.','That stays in the subagent’s context.'],
 ['Nothing: it must read the subagent’s files.','The result comes back as the tool result.'],
 ['A copy of the subagent’s system prompt.','Not what is returned.']]],
['1.3','The analysis subagent needs the URLs the search subagent found. How should that work?',[
 ['Run search first, then include its results in the analysis subagent’s task.','The coordinator passes what one subagent needs from another.'],
 ['Let the analysis subagent read the search subagent’s context.','Contexts are isolated.'],
 ['Have the two subagents message each other.','Bypasses the coordinator.'],
 ['Run both at once and hope the URLs arrive.','Analysis would start with nothing.']]],
['1.3','Which detail is most often missing from subagent tasks that come back off-target?',[
 ['The goal, scope and constraints, because subagents see only what their task contains.','Without them, a subagent fills the gaps with guesses.'],
 ['The coordinator’s full conversation history.','Too much, and mostly irrelevant.'],
 ['The model version.','Not the cause of off-target results.'],
 ['A request to be accurate.','Adds no information.']]],
['1.6','The coordinator splits a question into 40 tiny subtasks, each a single search, and drowns in results. What is better?',[
 ['Group related queries into fewer, meaningful subtasks that each return a digested result.','Right-sized subtasks balance parallel work with a manageable amount to combine.'],
 ['Split into even smaller subtasks.','Makes the overload worse.'],
 ['Use one subagent for everything.','Loses parallel work and focus.'],
 ['Raise the coordinator’s context limit.','Hides a design problem.']]],
['2.1','The agent has search_papers (academic databases) and search_web (general web), yet uses search_web for academic questions. What should you fix?',[
 ['The two descriptions: say when to use each, what each searches, and give an example query.','Clear boundaries in descriptions drive the right choice.'],
 ['Remove search_web.','Loses general search.'],
 ['Force search_papers on every call.','Breaks non-academic questions.'],
 ['Add a third tool that calls both.','More overlap, harder choices.']]],
['2.3','A citation-formatter subagent must always return its output through the format_citations tool, never as free text. How do you guarantee that?',[
 ['Force that tool with tool_choice for the formatter’s request.','A forced tool choice guarantees the structured call.'],
 ['Ask nicely in its prompt.','Probabilistic.'],
 ['Parse whatever text it returns.','Fragile, and the reason to use tools in the first place.'],
 ['Give it more tools to choose from.','Makes the free-text path no less likely.']]],
['5.4','Each subagent produces about 20,000 tokens of findings, and the coordinator’s context fills fast. What pattern helps?',[
 ['Subagents write full findings to files and return a short summary plus the file path; synthesis reads the files.','The coordinator holds summaries, and the detail stays available.'],
 ['Pass everything to the coordinator as before.','The problem you have.'],
 ['Cut subagent output to one sentence.','Loses the detail synthesis needs.'],
 ['Drop every second subagent.','Loses coverage.']]]
]},
/* ───────────── Scenario 4: Developer productivity with Claude ───────────── */
{n:4,set:'C',qs:[
['1.1','Your team is writing its own tool-calling loop for an agent that reads and edits code. What does the Agent SDK already give you?',[
 ['The agent loop itself, built-in tools such as Read, Edit, Grep and Bash, and hooks and permissions to control them.','Use the SDK’s loop and tools instead of rebuilding them.'],
 ['Only a wrapper for sending messages.','It runs the full agent loop.'],
 ['A UI for developers, but no tools.','Tools are a core part of it.'],
 ['Nothing for file work; you must write every tool.','File and shell tools are built in.']]],
['1.6','An engineer asks: “Make the codebase faster.” How should the agent start?',[
 ['Scope it first: ask what is slow or measure, find the hotspots, then propose focused tasks.','A vague goal needs investigation before work is broken into tasks.'],
 ['Rewrite the slowest-looking file straight away.','Guesswork without evidence.'],
 ['Apply every known optimisation everywhere.','Risky and mostly useless.'],
 ['Reply that the request is too vague.','The agent can help shape it.']]],
['1.7','Your SDK-based agent must continue yesterday’s investigation in code, with its history intact. How?',[
 ['Save the session_id from the first run and pass it as the resume option.','Resuming by id restores the conversation.'],
 ['Re-send yesterday’s final answer as a new prompt.','Loses the tool results and reasoning.'],
 ['Start fresh and repeat every step.','Wastes the earlier work.'],
 ['Use a bigger model.','Unrelated to continuing a session.']]],
['2.5','Which TWO are good uses of Bash for this agent?',[
 ['Running the test suite.','Running commands is what Bash is for.'],
 ['Running git commands such as git log or git diff.','Version-control commands run in the shell.'],
 ['Reading a file with cat.','Use Read, which is built for it.'],
 ['Searching file contents with grep -r.','Use the Grep tool instead.']],2],
['2.5','The agent must rename a variable everywhere inside one file. Which tool and option fit?',[
 ['Edit with replace_all set to true.','Replaces every exact occurrence in the file in one call.'],
 ['Edit once for each occurrence.','More calls and more chances to miss one.'],
 ['Write the whole file from memory.','Risks dropping unrelated content.'],
 ['Glob for the variable name.','Glob finds files by name; it does not edit them.']]],
['2.4','The team wants to use a vendor-hosted MCP server in Claude Code. How is it added?',[
 ['As a remote server, for example claude mcp add --transport http with its URL, using the vendor’s authentication.','Remote MCP servers connect over HTTP.'],
 ['Download the vendor’s source and run it locally.','Unnecessary for a hosted server.'],
 ['Paste the vendor’s docs into CLAUDE.md.','Docs are not a connection.'],
 ['Call the vendor’s API through Bash with curl.','Loses typed tools and descriptions.']]],
['2.2','An internal MCP tool returns a raw 80-line stack trace when its database query fails. What should it return?',[
 ['A short, actionable message with an error category (and retryable flag), while logging the details on the server.','The model gets what it needs to decide; engineers still get the trace in logs.'],
 ['The full stack trace, for completeness.','Noise to the model, and it can leak internals.'],
 ['An empty success result.','Hides the failure.'],
 ['Nothing, and let the call time out.','Wastes time and explains nothing.']]],
['5.4','npm test prints thousands of lines into the agent’s context on every run. What helps?',[
 ['Run tests with quieter output (failures only), or write the output to a file and search it.','Keeps the signal and drops the noise.'],
 ['Keep the full output in case it matters.','Fills the context with passing-test noise.'],
 ['Stop running tests.','Loses verification.'],
 ['/clear after every test run.','Also throws away useful context.']]]
]},
{n:4,set:'D',qs:[
['1.6','A dependency upgrade has breaking changes. How should the agent break down the work?',[
 ['Find every usage first (for example with Grep), plan the change for each kind of usage, and run tests after each step.','Discovery, then planned changes, then checks.'],
 ['Bump the version and fix whatever breaks.','Reactive and hard to follow.'],
 ['Rewrite the affected modules from scratch.','Far more risk than needed.'],
 ['Pin the old version permanently.','Avoids the task.']]],
['1.7','The investigation produced insights the whole team should benefit from in future sessions. Where should they go?',[
 ['Into CLAUDE.md or project docs, so every future session loads or can read them.','Shared, lasting knowledge belongs in files, not in one person’s session.'],
 ['Nowhere: teammates can resume your session.','Sessions are personal and grow stale.'],
 ['Into a very long session name.','Not a knowledge store.'],
 ['Into a chat message to yourself.','Not available to Claude or the team.']]],
['2.5','The agent needs a quick picture of how an unfamiliar directory is laid out. Which tool fits first?',[
 ['Glob with patterns such as src/**/*.ts to list the files.','Maps the structure without reading contents.'],
 ['Read every file in the directory.','Slow and floods the context.'],
 ['Grep for the word “function”.','Searches contents; it does not show structure.'],
 ['Edit a file to add a comment.','Changes code instead of exploring.']]],
['2.5','You need TODO comments, but only in TypeScript files. What is the efficient way?',[
 ['Grep for TODO with a file filter such as *.ts.','One search, already narrowed by file type.'],
 ['Glob all .ts files, then Read each one.','Many reads for what one search does.'],
 ['Grep the whole repo, then sort the results by hand.','Includes files you do not want.'],
 ['Bash with find and cat.','The built-in tools do this better.']]],
['2.4','The agent calls your internal ticket API through Bash with curl and often gets the parameters wrong. What is a better integration?',[
 ['Build an MCP server that exposes focused ticket tools with clear descriptions and handles authentication.','Typed tools with descriptions are easier to use correctly.'],
 ['Add the API docs to every prompt.','Context-heavy and still error-prone.'],
 ['Let the agent keep guessing.','The failures continue.'],
 ['Give the agent admin rights on the API.','More access does not fix wrong parameters.']]],
['2.1','get_ticket has a parameter called id. The model sometimes passes an internal number, sometimes a key like PROJ-123. What should you change?',[
 ['Give it a precise name and description, for example ticket_key with the format PROJ-123 and an example.','Clear parameter names and descriptions remove the guesswork.'],
 ['Accept both and guess which one was meant.','Guessing causes wrong lookups.'],
 ['Tell the engineer to always type the key.','The model is the one filling in the parameter.'],
 ['Remove the parameter.','The tool cannot work without it.']]],
['2.3','A test-writer subagent should read code, write test files and run tests, but never push to git. How should you set it up?',[
 ['Give it Read, Write, Edit and Bash, with permission rules that allow test commands and block git push.','Scoped tools and permissions match the role.'],
 ['Give it every tool and say “don’t push” in its prompt.','The prompt is not a control.'],
 ['Give it Read only.','It could not write or run tests.'],
 ['Run it with all permission checks skipped.','Removes the control you need.']]],
['3.2','Your /new-service skill must create 12 files from templates in exactly the same way every time. How should it work?',[
 ['Bundle a script and templates in the skill’s folder, and have SKILL.md run the script.','Deterministic steps belong in code; the skill guides when and how to run it.'],
 ['Describe all 12 files in prose and let Claude write them.','Small differences creep in each time.'],
 ['Paste the templates into CLAUDE.md.','Loads them into every session.'],
 ['Ask developers to copy an old service by hand.','Manual and inconsistent.']]]
]},
/* ───────────── Scenario 5: Claude Code for continuous integration ───────────── */
{n:5,set:'C',qs:[
['3.6','Your team wants Claude Code to review pull requests on GitHub with the least setup. What is the usual starting point?',[
 ['The official Claude Code GitHub Action (for example installed with /install-github-app), configured with your review prompt and API key secret.','A supported integration built for this job.'],
 ['A cron job that copies PRs into a chat window.','Manual and fragile.'],
 ['Reviewers pasting diffs into Claude by hand.','Not automated.'],
 ['A custom web scraper of the PR page.','Reinvents what the action does.']]],
['3.6','The pipeline should fail when Claude finds a critical issue. How?',[
 ['Request structured JSON output, have a script check the severities, and set the job’s exit code.','Decisions based on structured data are reliable.'],
 ['Look for the word “critical” in Claude’s prose.','Fragile wording checks.'],
 ['Ask Claude to fail the build itself.','The pipeline should decide from the data.'],
 ['Fail every PR with any finding.','Blocks on trivial notes.']]],
['3.6','The CI run stalls because Claude wants permission to run npm test, and nobody is there to approve it. What should you do?',[
 ['Pre-approve exactly what the job needs, for example --allowedTools "Bash(npm test)" or a project settings rule.','Headless runs need permissions decided in advance.'],
 ['Skip all permission checks.','Over-broad for one command.'],
 ['Have someone watch CI and click approve.','Defeats the automation.'],
 ['Remove testing from the job.','Loses the value of the run.']]],
['4.1','The review bot comments on generated files such as lockfiles and compiled bundles. What should you add?',[
 ['Explicit exclusion criteria, for example “skip generated files: lockfiles, dist/, *.min.js”.','Say what not to review, as concretely as what to review.'],
 ['Ask it to use judgement about generated files.','Vague; the noise continues.'],
 ['Delete generated files from the repo.','Often not possible.'],
 ['Limit reviews to five comments.','May drop real findings instead.']]],
['4.1','Many findings are vague (“this could be a problem”). What requirement makes findings actionable?',[
 ['Each finding must state the concrete failure: what input or situation breaks and what goes wrong. Drop findings that cannot.','A concrete failure scenario filters speculation.'],
 ['Each finding must be at least three sentences.','Longer is not more concrete.'],
 ['Use stronger wording.','Tone does not add evidence.'],
 ['Report everything, and let developers decide.','Leads to the noise developers already ignore.']]],
['4.2','You are adding few-shot examples to the review prompt. How should you choose them?',[
 ['Three to five varied examples that cover the tricky cases, including one with no findings.','Diversity teaches judgement; near-duplicates teach one pattern.'],
 ['Twenty examples of the same kind of bug.','Over-fits to one pattern.'],
 ['One example to save tokens.','Too little to show the range.'],
 ['Examples from another company’s codebase.','Their conventions may not match yours.']]],
['4.6','A first pass produces many candidate issues, some of them false. What second pass cuts the false positives?',[
 ['A verification pass that checks each candidate against the code and keeps only those with evidence.','Separating finding from checking raises precision.'],
 ['Run the first pass again and keep issues found twice.','Repeats the same blind spots.'],
 ['Keep the top ten by length.','Length is not accuracy.'],
 ['Ask developers to vote.','Shifts the work back to people.']]],
['5.1','For each changed function, the review sees only the diff and misjudges how it is used. What context should you add?',[
 ['The code the change depends on: surrounding function, signatures and key callers, not the whole repo.','Targeted context gives meaning without flooding the prompt.'],
 ['The entire repository.','Too much; important parts get lost.'],
 ['Nothing more; diffs are enough.','The problem shows they are not.'],
 ['The full git history of the file.','Mostly irrelevant.']]]
]},
{n:5,set:'D',qs:[
['3.6','Developers run a /security-review skill locally. CI should apply exactly the same review. How?',[
 ['Commit the skill in .claude/skills and invoke it in the CI run’s prompt, for example claude -p "/security-review".','Same skill, same rules, in both places.'],
 ['Rewrite the review instructions inside the CI script.','Two copies drift apart.'],
 ['Have CI ask a developer to run it.','Not automated.'],
 ['Use a different review in CI.','Inconsistent results.']]],
['3.6','A CI step generates tests, but some of them fail when run. How should the step work?',[
 ['Run the generated tests, feed the failures back to Claude to fix, and cap the number of rounds.','Run, check and fix, within a limit.'],
 ['Commit the tests without running them.','Ships broken tests.'],
 ['Delete every failing test.','May delete tests that caught real bugs.'],
 ['Generate twice as many tests.','More unchecked output.']]],
['4.1','Reviews keep suggesting refactors when you only want bugs and security issues. What should the prompt say?',[
 ['Exactly which categories to report (with an example of each) and that refactoring suggestions are out of scope.','Explicit scope keeps reviews on task.'],
 ['“Focus on important things.”','Vague.'],
 ['“Be brief.”','Brief refactor notes are still off-scope.'],
 ['Nothing; developers can ignore them.','Noise erodes trust.']]],
['4.2','Your prompt mixes instructions and example reviews, and Claude sometimes treats examples as instructions. What helps?',[
 ['Wrap each example in clear tags such as <example>, separate from the instructions.','Structure shows the model which text is which.'],
 ['Put everything in one paragraph.','Makes the confusion worse.'],
 ['Remove the examples.','Loses their benefit.'],
 ['Write the examples in capital letters.','Formatting by shouting does not separate them.']]],
['4.3','Your findings schema requires a suggested_fix on every finding, and the model invents weak fixes. What should change?',[
 ['Make suggested_fix optional (or nullable), for use only when a fix is clear.','A required field pushes the model to fill it with something.'],
 ['Keep it required, and ask for better fixes.','Still forces invention.'],
 ['Remove severity instead.','Unrelated field.'],
 ['Post-process fixes to look nicer.','Polishes invented content.']]],
['4.4','How can a script check that each finding really points at code that exists?',[
 ['Require a short exact quote of the flagged code with each finding, and verify the quote appears at the stated file and line.','A checkable quote catches findings that point at nothing.'],
 ['Trust the line numbers.','Line numbers can be wrong.'],
 ['Ask the model whether it is sure.','Self-assessment is not verification.'],
 ['Check only that the JSON parses.','Valid JSON can still be wrong.']]],
['4.5','A nightly job assumes batch results arrive within an hour. Sometimes they take ten. What is the right design?',[
 ['Design for up to 24 hours: start earlier, poll the batch status, and handle late completion.','Batches promise completion within 24 hours, not within an hour.'],
 ['Cancel any batch running longer than an hour.','Throws away work that would have finished.'],
 ['Send each request synchronously at the same time.','Loses the batch savings.'],
 ['Complain to the vendor.','The behaviour is within the documented limit.']]],
['1.6','Linters and type checkers already catch style and type errors. How should Claude’s review fit in?',[
 ['Run deterministic tools first, and point Claude at what they cannot judge, such as logic, security and design.','Use each tool for what it does best.'],
 ['Have Claude repeat every linter check.','Duplicates cheaper, deterministic checks.'],
 ['Drop the linters and rely on Claude.','Deterministic checks are more reliable for their job.'],
 ['Run Claude only when linters pass with no warnings.','Arbitrary, and delays useful feedback.']]]
]},
/* ───────────── Scenario 6: Structured data extraction ───────────── */
{n:6,set:'C',qs:[
['4.3','Invoices have many line items, but the model sometimes merges them into one text field. How should the schema express them?',[
 ['As an array of objects, each with required fields such as description, quantity and unit_price.','Structure in the schema produces structured output.'],
 ['As one long string to split later.','Parsing free text is fragile.'],
 ['As line_item_1 to line_item_50.','Arbitrary limits and many empty fields.'],
 ['Leave line items out of the schema.','Loses required data.']]],
['4.3','The model adds keys such as "notes" that your parser does not expect. What should the schema do?',[
 ['Disallow extra keys (additionalProperties: false) in a strict schema.','Only the fields you define can appear.'],
 ['Add “no extra keys” to the prompt.','Not enforced.'],
 ['Ignore unknown keys silently.','Hides drift you may want to know about.'],
 ['Add a notes field to everything.','Encourages more free text.']]],
['4.3','An 80-field schema covering every section of a contract is giving poorer results. What tends to help?',[
 ['Split it into focused extractions per section, each with a smaller schema, then merge.','Smaller, focused tasks are more accurate.'],
 ['Add more fields for completeness.','Makes it worse.'],
 ['Lower max_tokens.','Can cut output short.'],
 ['Ask for all fields as free text.','Loses structure and validation.']]],
['4.4','Which TWO validation failures are unlikely to be fixed by asking the model to retry?',[
 ['A required value that simply is not in the document.','Retrying cannot create missing information.'],
 ['A scanned page that is illegible.','The input itself is the problem.'],
 ['A date returned as "March 4" instead of ISO 8601.','A format error that a retry with feedback can fix.'],
 ['An enum value spelled slightly wrong.','Also fixable with specific feedback.']],2],
['4.4','Should the model check its own arithmetic, for example that tax is 20% of the subtotal?',[
 ['No: have it extract the raw numbers, and check the arithmetic in code.','Code checks arithmetic reliably; the model reads documents.'],
 ['Yes: ask it to double-check every sum.','Adds cost without a guarantee.'],
 ['Yes, and trust its answer without checking.','Unverified.'],
 ['Skip arithmetic checks altogether.','Loses a cheap, valuable check.']]],
['4.2','When a field is missing from a document, the model sometimes invents a value. What should the few-shot examples show?',[
 ['At least one document where the field is absent and the correct output is null.','Shows that null is the right answer when data is missing.'],
 ['Only documents where every field is present.','Teaches that every field always has a value.'],
 ['Longer prose about not inventing values.','Less clear than an example.'],
 ['Examples with invented placeholder values.','Teaches exactly the wrong thing.']]],
['4.5','You need to extract 250,000 invoices with the Message Batches API. What should you plan for?',[
 ['Split the work into several batches within the per-batch limits, each request with a unique custom_id.','A single batch has request-count and size limits.'],
 ['One batch with all 250,000 requests.','Exceeds the limits.'],
 ['250,000 synchronous calls instead.','Loses the batch discount.'],
 ['Reuse custom_ids across batches.','Makes results hard to match.']]],
['5.5','Reviewers take a long time to check each flagged extraction. What speeds them up without lowering quality?',[
 ['Show each extracted value with its source location or quote, so reviewers can verify it at a glance.','Evidence next to each value makes checking fast.'],
 ['Show only the extracted values.','Reviewers must hunt through the document.'],
 ['Skip review for half the documents at random.','Lowers quality without targeting.'],
 ['Ask reviewers to work faster.','Not a design change.']]]
]},
{n:6,set:'D',qs:[
['4.3','A classification is more accurate when the model notes its evidence first. How can the schema support this?',[
 ['Put a short evidence field (a source quote) before the classification field.','Grounding the answer in evidence helps on ambiguous documents.'],
 ['Put the classification first and add no other fields.','Leaves no room to ground the answer.'],
 ['Ask for a confidence score only.','A score without evidence is hard to check.'],
 ['Remove the classification and let reviewers decide.','Gives up on automation.']]],
['4.4','Validation failures cluster on one field across many suppliers. What should you do besides retrying?',[
 ['Fix the cause: improve that field’s description, schema or examples, then re-check on a test set.','Repeated failures point to a design problem, not bad luck.'],
 ['Increase the retry count.','Costs more and repeats the cause.'],
 ['Make the field optional to stop failures.','Hides the problem.'],
 ['Ask suppliers to change their invoices.','Not in your control.']]],
['4.4','Validation fails because line items do not sum to the stated total. The document really does contain the discrepancy. What should happen?',[
 ['Keep both values, flag the discrepancy, and route the document to review rather than “fixing” it.','The data must reflect the document; the conflict needs a human.'],
 ['Retry until the numbers add up.','Pressures the model to invent consistency.'],
 ['Overwrite the total with the computed sum.','Changes what the document says.'],
 ['Drop the line items.','Loses the evidence.']]],
['4.2','Your few-shot examples are all clean, typed invoices, but production documents vary widely. Which examples should you add?',[
 ['Examples taken from the difficult real cases, such as unusual layouts, handwriting or missing fields.','Examples should cover the cases that actually go wrong.'],
 ['More clean examples.','Adds nothing new.'],
 ['Synthetic examples that look like the clean ones.','Same gap.'],
 ['No examples at all.','Loses guidance.']]],
['4.5','How do you know when a batch has finished and its results are ready?',[
 ['Poll the batch’s processing status until it shows ended, then retrieve the results.','The status tells you when to fetch.'],
 ['Wait exactly one hour, then fetch.','Timing varies.'],
 ['Fetch immediately after creating the batch.','Results are not ready.'],
 ['Check whether your bill has changed.','Not a completion signal.']]],
['4.5','Can one batch mix requests with different prompts and schemas, for example invoices and contracts?',[
 ['Yes: each request in a batch is an independent Messages request with its own parameters.','Batches group requests; they do not force them to be the same.'],
 ['No: every request must be identical.','Not required.'],
 ['Only if the documents are the same length.','Length does not matter.'],
 ['Only within a single model call.','Each request is its own call.']]],
['5.5','You plan to change the extraction prompt. How do you make sure accuracy does not drop?',[
 ['Run old and new prompts on a labelled test set and compare accuracy before deploying.','Regression testing turns a guess into evidence.'],
 ['Deploy it and watch for complaints.','Finds problems late.'],
 ['Read a few outputs and decide.','Too small a sample to judge.'],
 ['Trust that a newer prompt is better.','Not evidence.']]],
['5.1','A contract starts with a definitions section that changes the meaning of later clauses. You extract it in chunks. What should you do?',[
 ['Include the definitions section with every chunk, so each chunk is read with the right meanings.','Shared context that changes meaning must travel with each part.'],
 ['Extract the definitions only from the first chunk.','Later chunks lose the meanings they depend on.'],
 ['Skip the definitions to save tokens.','Leads to misread clauses.'],
 ['Put all chunks into one request.','Brings back the attention problem chunking was meant to fix.']]]
]}
);
window.PS.sort((a,b)=>a.n-b.n||a.set.localeCompare(b.set));
