/* Fundamentals questions: [step, stem, [[option, why] x4], correctIndex]. Shared by fundamentals.html and dashboard.html. */
window.FQS=[
[1,'Your app asks Claude a question, then sends a follow-up: “and the second one?” Claude answers as if it never saw the first. Why?',[
 ['Claude’s memory of the session timed out.','There is no session memory to time out; every call is independent.'],
 ['The follow-up request did not include the earlier messages.','Right. The API is stateless, so the conversation is something your code resends each time.'],
 ['The request needs a session ID.','The Messages API has no session IDs; context travels inside the request.'],
 ['Temperature was set too high.','Randomness changes wording, not whether earlier turns are visible.']],1],
[2,'A support agent works well for five turns, then starts forgetting the customer’s order number. Most likely cause and fix?',[
 ['Long tool results are filling the context; trim them and keep key facts in a short pinned summary.','Right. The facts are being crowded out, so manage what is in the context.'],
 ['The model is too small; switch to a bigger one.','Avoids the cause. A bigger window fills up the same way.'],
 ['Add “remember the order number” to the system prompt.','An instruction does not make room; the number is still buried in noise.'],
 ['Lower max_tokens.','max_tokens limits the reply, not what Claude reads.']],0],
[3,'Your pipeline asks for JSON in the prompt, and about 1 reply in 50 will not parse. What is the most reliable fix?',[
 ['Write “ONLY output valid JSON” in capitals.','Still a request; it reduces failures but cannot guarantee them away.'],
 ['Retry whenever parsing fails.','Treats the symptom and adds cost and delay.'],
 ['Use structured output with a JSON schema.','Right. The shape is enforced, so every reply parses.'],
 ['Extract the JSON with a regular expression.','Fragile, and does not fix replies that are not valid JSON.']],2],
[3,'Some invoices have no PO number. The schema marks po_number as required, and Claude returns invented numbers. Fix?',[
 ['Tell Claude never to make up values.','The schema still demands a value, so the pressure to invent remains.'],
 ['Check PO numbers with a format regex.','An invented number can match the format.'],
 ['Lower the temperature.','Does not remove the requirement to fill the field.'],
 ['Make po_number optional (nullable) so “not present” is a valid answer.','Right. Give the model an honest way to say the data is missing.']],3],
[4,'Who actually runs a tool such as lookup_order?',[
 ['Claude, on Anthropic’s servers.','Claude only asks; it cannot reach your systems.'],
 ['Your code. Claude returns a tool_use block asking for it.','Right. You run the function and return a tool_result.'],
 ['The MCP protocol, automatically.','MCP is one way to package tools, but a client and server you run still execute them.'],
 ['Whoever owns the API key.','The key is for billing and identity, not execution.']],1],
[4,'Claude keeps calling search_tickets when it should call get_ticket. What should you fix first?',[
 ['Delete search_tickets.','Loses a useful tool instead of fixing the confusion.'],
 ['Add example conversations to the prompt.','Can help, but the confusion comes from the tool descriptions themselves.'],
 ['Force that specific tool on every call.','Fixes one call and breaks every case where search was right.'],
 ['Rewrite both descriptions: what each does, when to use it, an example input.','Right. Claude chooses from the descriptions, so make them clear and distinct.']],3],
[5,'How should an agent loop decide it is finished?',[
 ['After a fixed ten iterations.','Cuts long tasks short and wastes calls on short ones.'],
 ['When Claude’s text contains the word “DONE”.','Parsing text is fragile; Claude may phrase it differently.'],
 ['When stop_reason is "end_turn" rather than "tool_use".','Right. The API tells you directly.'],
 ['When a tool returns an empty result.','An empty result is information, not a finish signal.']],2],
[5,'A tool call fails because the order service timed out. What should your code send back to Claude?',[
 ['Nothing; skip to the next turn.','Every tool_use needs a matching tool_result, or the request is invalid.'],
 ['A tool_result with is_error set and a structured reason (timeout, retryable).','Right. Claude can then retry, try another route or tell the user.'],
 ['An empty successful result.','Claude would conclude the order does not exist.'],
 ['Raise an exception and end the conversation.','Throws away a recoverable situation.']],1],
[6,'Policy says refunds over $500 need a person. The prompt says so, yet 1 conversation in 200 refunds $600. Best fix?',[
 ['Repeat the rule at the end of the prompt.','Raises compliance a little; still not every time.'],
 ['Ask Claude to double-check before refunding.','Still relies on the model following an instruction.'],
 ['Fine-tune the model on refund cases.','Expensive and still probabilistic.'],
 ['A PreToolUse hook that denies process_refund above $500 and says to escalate.','Right. Code enforces the rule every time and tells Claude what to do instead.']],3],
[6,'A tool returns 40 fields and the agent needs 5. Where is the cleanest place to trim?',[
 ['A PostToolUse hook (or the tool itself) that returns only the 5 fields.','Right. Claude never sees the noise, so it cannot crowd the context.'],
 ['Tell Claude to ignore the other fields.','The fields still take up context on every turn.'],
 ['Use a model with a bigger context window.','Postpones the problem and costs more.'],
 ['Summarise the whole conversation every turn.','Heavy-handed, and summaries can lose exact values.']],0],
[7,'Your team wants every developer’s Claude Code to use the same internal ticket MCP server. Where does the config go?',[
 ['Each person’s user-level config.','Personal; new teammates would not get it.'],
 ['CLAUDE.md, describing the server.','Instructions do not connect a server.'],
 ['A project .mcp.json committed to the repo, with the token written as ${TICKETS_TOKEN}.','Right. Shared config, personal secret.'],
 ['A project .mcp.json with the token pasted in.','Shared, but it leaks a secret into git.']],2],
[7,'What does MCP standardise?',[
 ['How tools, resources and prompts are offered to AI apps, so one server works with many clients.','Right. It is a plug standard between AI apps and tools.'],
 ['How models are trained.','Unrelated to training.'],
 ['How Claude stores long-term memory.','MCP does not give Claude memory.'],
 ['The JSON schema language.','It uses JSON Schema for inputs but does not define it.']],0],
[8,'A research subagent’s report ignores the date range the user asked for. Why?',[
 ['Subagents share the coordinator’s context and got confused.','They do not share it; each starts fresh.'],
 ['The subagent used a weaker model.','The missing detail was never given to it.'],
 ['WebSearch ignores dates.','Searches can be scoped; the agent just was not told to.'],
 ['The subagent starts with a fresh context, and the coordinator left the date range out of the task.','Right. Put every requirement in the task you hand over.']],3],
[8,'Why use subagents at all?',[
 ['They are cheaper per token.','Price per token does not change.'],
 ['Each works in a fresh, focused context and returns a summary, keeping the coordinator lean; independent ones can run in parallel.','Right. Context isolation and parallelism.'],
 ['They remember more than the main agent.','They remember less: only their task.'],
 ['Tool use requires them.','A single agent can use tools.']],1],
[9,'Where do team coding conventions go so every teammate’s Claude Code follows them?',[
 ['The project CLAUDE.md (or .claude/rules/), committed to git.','Right. Loaded for everyone who works in the repo.'],
 ['~/.claude/CLAUDE.md on each machine.','Personal: only applies to you.'],
 ['Paste them at the start of each session.','Easy to forget and lost after the session.'],
 ['A skill.','Skills run on demand; conventions should always apply.']],0],
[9,'How do you run Claude Code inside a CI pipeline?',[
 ['Start claude interactively in the runner.','No one is there to answer prompts.'],
 ['Use plan mode.','Plan mode proposes and waits for approval.'],
 ['claude -p "…" with --output-format json (and --json-schema for a fixed shape).','Right. Non-interactive, machine-readable output.'],
 ['Put the API key in CLAUDE.md.','Never put secrets in files; use a CI secret.']],2],
[9,'Before a large multi-file refactor in Claude Code, what should you do first?',[
 ['Turn off permission prompts.','Speeds things up but removes your checkpoints.'],
 ['Run /compact.','Frees context but does not plan the work.'],
 ['Write every instruction into one very long prompt.','Hard to review; still edits before agreeing a plan.'],
 ['Use plan mode to explore the code and agree a plan before any edits.','Right. Explore and plan first when the change is wide.']],3]
];
