/* Practice set E: topics added in version 1.2 of the exam guide (December 2026).
   Scenario 2 covers 3.1 (CLAUDE.md vs permission rules vs hooks) and 5.1 (sliding windows and the
   context that tool definitions use). Scenario 5 covers 3.6 (--max-turns, --max-budget-usd,
   --system-prompt vs --append-system-prompt, REVIEW.md).
   Written for this project against the "Claude Certified Architect – Foundations Exam Guide"
   (v1.2, December 2026) and checked against the Claude Code docs. None is copied from any source.
   Format: [taskStatement, stem, [[option, why], ...], k]; the first k options are correct. */
window.PS.push(
/* ───────────── Scenario 2: Code generation with Claude Code ───────────── */
{n:2,set:'E',qs:[
['3.1','The team prefers early returns over nested if-blocks. Occasional exceptions are fine. Where should this go?',[
 ['In the project CLAUDE.md, as an instruction.','A preference that can bend now and then is guidance, and CLAUDE.md is where guidance lives.'],
 ['A deny rule in .claude/settings.json.','Permission rules allow or block tool calls; they cannot express a coding style.'],
 ['A PreToolUse hook that rejects any Edit containing a nested if.','Over-engineered and brittle for a preference that allows exceptions.'],
 ['A PostToolUse hook that rewrites nested ifs.','Automatic rewrites of logic are risky, and the rule is only a preference.']]],
['3.1','Claude must never read the .env file, even though CLAUDE.md already says so. What makes this a guarantee?',[
 ['A deny rule such as Read(./.env) in the project’s .claude/settings.json.','A prohibition belongs in permission rules: a deny rule blocks the call every time, whatever the prompt says.'],
 ['Repeat the instruction in CLAUDE.md in capital letters.','Still an instruction; it is usually followed, not guaranteed.'],
 ['A skill that reminds Claude about secrets.','Skills load on demand and only guide; they do not block anything.'],
 ['A PostToolUse hook that deletes .env after it is read.','Runs after the read, so the secret has already entered the context.']]],
['3.1','The test suite must run after every edit Claude makes to src/, every time, for the whole team. What fits?',[
 ['A PostToolUse hook on Edit|Write in the project’s .claude/settings.json.','An action that must run every time belongs in a hook, and project settings share it through git.'],
 ['“Always run the tests after editing” in CLAUDE.md.','Guidance: Claude will usually do it, but not every time.'],
 ['An allow rule for Bash(npm test *).','Pre-approves running tests; it does not make anyone run them.'],
 ['A deny rule on Edit until tests pass.','Blocks the edits that the tests are meant to check.']]],
['3.1','Match each requirement to its mechanism: (1) “prefer small functions”, (2) “never run git push”, (3) “format every edited file”. Which mapping is right?',[
 ['(1) CLAUDE.md, (2) a permission deny rule, (3) a hook.','Preference → instruction; prohibition → permission rule; action that must always run → hook.'],
 ['All three in CLAUDE.md.','Fine for (1), but (2) and (3) need enforcement, not guidance.'],
 ['(1) a hook, (2) CLAUDE.md, (3) a permission rule.','Each one is in the wrong place: hooks run actions, rules block calls, CLAUDE.md guides.'],
 ['All three as hooks.','A hook cannot sensibly enforce a style preference, and a deny rule is simpler for a prohibition.']]],
['3.1','A developer allows Bash(git push *) in their own ~/.claude/settings.json. The project settings deny it. Claude tries to push. What happens, and why is this the right design?',[
 ['The push is blocked: deny rules are checked before allow rules, so a team prohibition can’t be overridden by a personal allow.','That is what makes settings permissions enforced configuration rather than guidance.'],
 ['The push runs, because user settings win over project settings.','Deny is checked first in every scope; an allow cannot carve an exception out of it.'],
 ['Claude asks the developer to choose.','A matching deny rule blocks without a prompt.'],
 ['Both rules are ignored and the default applies.','Rules do not cancel each other out.']]],
['3.1','Which TWO requirements belong in settings or hooks rather than in CLAUDE.md?',[
 ['Never write to the migrations/ folder that has already shipped.','A prohibition: an Edit deny rule enforces it every time.'],
 ['Run the linter on each file Claude changes.','An action that must run every time: a hook.'],
 ['Prefer descriptive variable names.','A preference: CLAUDE.md is enough.'],
 ['Explain non-obvious code in comments.','Guidance about style: CLAUDE.md.']],2],
['5.1','Eight MCP servers are connected, with about 150 tools, but today’s task uses only the GitHub server. Claude has less room for the code than expected. What helps?',[
 ['Disable the servers this task doesn’t need (for example in /mcp), because tool definitions take up context.','Loaded tool definitions use context on every request; fewer servers leave more room for the work.'],
 ['Raise max_tokens.','That limits the reply, not the input.'],
 ['Run /compact.','Compaction shrinks the conversation, not the tool definitions.'],
 ['Shorten CLAUDE.md to one line.','Helps a little, but leaves the largest cost in place.']]],
['5.1','A long-running assistant keeps only the last 20 turns verbatim (a sliding window) and drops older ones. It forgets the ticket number agreed in turn 3. What is the fix?',[
 ['Keep a pinned facts block (ids, amounts, decisions) outside the window and send it every request; the window then handles only recent turns.','A sliding window bounds context; key facts must live outside it so they never slide out.'],
 ['Make the window 200 turns.','Postpones the problem and spends context on mostly stale turns.'],
 ['Drop the window and send the whole history forever.','Grows until it no longer fits.'],
 ['Ask the user to repeat the ticket number when needed.','Pushes the system’s failure onto the user.']]]
]},
/* ───────────── Scenario 5: Claude Code for continuous integration ───────────── */
{n:5,set:'E',qs:[
['3.6','A CI review job sometimes keeps exploring for over an hour, and a few runs have cost far more than expected. What stops a runaway run inside Claude Code itself?',[
 ['Run with -p plus --max-turns and --max-budget-usd, so Claude Code stops after N turns or once estimated spend reaches the cap.','Turn and budget limits bound the run however the agent behaves.'],
 ['Tell Claude in the prompt to finish quickly and cheaply.','An instruction, not a limit.'],
 ['Rely on the CI job timeout alone.','Kills the job with no result, and it does not cap spend.'],
 ['Use --output-format json.','Changes the format of the output, not how long the run goes on.']]],
['3.6','You set --max-budget-usd 2.00 on a CI run. Which statement is true?',[
 ['It stops the run once Claude Code’s estimated spend reaches about $2. Spend can go slightly past the cap, so leave headroom.','The check uses a client-side estimate and stops the run; it is not an exact billing limit.'],
 ['It guarantees your bill for the run never exceeds $2.00.','The cap uses an estimate and can be passed; it is not a billing guarantee.'],
 ['It works in interactive sessions as well as print mode.','It is a print-mode (-p) flag for non-interactive runs.'],
 ['It limits the number of turns to 2.','That would be --max-turns.']]],
['3.6','Your CI review should add one instruction, “report only bugs and security issues”, while keeping all of Claude Code’s built-in behaviour. Which flag?',[
 ['--append-system-prompt "Report only bugs and security issues"','Appends your text to the default system prompt, so the built-in guidance stays.'],
 ['--system-prompt "Report only bugs and security issues"','Replaces the entire default prompt, removing the built-in guidance you wanted to keep.'],
 ['--output-format json','Controls the output format, not the instructions.'],
 ['--max-turns 1','Limits turns; it adds no instruction.']]],
['3.6','When would --system-prompt (rather than --append-system-prompt) be the right choice?',[
 ['When you want to replace Claude Code’s default system prompt entirely with your own, for example for a narrowly defined non-coding task.','--system-prompt replaces the whole default prompt; --append-system-prompt adds to it.'],
 ['Whenever you add any instruction at all.','For adding an instruction, appending keeps the defaults and is the safer choice.'],
 ['When you need machine-readable output.','That is --output-format json with --json-schema.'],
 ['When the run must not wait for input.','That is -p.']]],
['3.6','The automated code review keeps flagging lockfiles and minor naming issues. You want to change what reviews flag and skip without changing how Claude behaves on other tasks. Where should these instructions go?',[
 ['REVIEW.md at the repository root: instructions that apply to code review only.','REVIEW.md tunes what reviews flag, at what severity, and what to skip.'],
 ['The root CLAUDE.md.','CLAUDE.md is read for every task, so review-only rules would leak into everything else.'],
 ['Each developer’s ~/.claude/CLAUDE.md.','Personal, not shared, and not read by the review.'],
 ['A comment at the top of each lockfile.','Not a configuration mechanism.']]],
['3.6','Which TWO belong in REVIEW.md rather than CLAUDE.md?',[
 ['“Report at most five nits per review.”','A review-only rule about what to report.'],
 ['“Skip generated files under src/gen/ and any *.lock file.”','A review-only exclusion.'],
 ['“We use pnpm, not npm.”','Project context every task needs: CLAUDE.md.'],
 ['“Run tests with pnpm test.”','A general project instruction: CLAUDE.md.']],2],
['3.6','A pull request edits REVIEW.md to add a new exclusion, but the review on that same PR ignores it. Why?',[
 ['Reviews read REVIEW.md from the base or default branch, never from the pull request’s own changes; merge the change first.','This stops a PR from turning off checks on itself.'],
 ['REVIEW.md is only read once a week.','It is read on each review.'],
 ['Exclusions must go in CLAUDE.md.','Exclusions are exactly what REVIEW.md is for.'],
 ['The file must be named review.txt.','The file is REVIEW.md at the repository root.']]],
['3.6','Which TWO measures keep an unattended CI run from iterating or spending without bound?',[
 ['--max-turns, to cap the number of agentic turns.','Stops the loop after a fixed number of turns.'],
 ['--max-budget-usd, to cap estimated spend.','Stops the run once estimated spend reaches the cap.'],
 ['A sentence in the prompt asking Claude to be efficient.','Guidance, not a limit.'],
 ['--verbose, to log every turn.','Observes the run but does not stop it.']],2]
]}
);
