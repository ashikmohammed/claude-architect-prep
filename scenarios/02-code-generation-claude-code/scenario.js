// Scenario 2 data for the CCA Scenario Lab. Code in `files` is tagged with ⟦tags⟧ that steps highlight.
(window.SCN=window.SCN||[]).push({
n:2,shuffle:true,slug:'02-code-generation-claude-code',title:'Code generation with Claude Code',short:'Claude Code',
sub:'A team uses Claude Code on a TypeScript web app. Follow a migration, a quick fix and a new teammate through memory files, plan mode, hooks and tests.',
dom:['D3','D5'],
map:{st:{
 task:{l:['Task','arrives'],x:.06,y:.5,lp:'a'},
 load:{l:['CLAUDE.md','& rules'],x:.2,y:.5,lp:'a'},
 plan:{l:['Plan','mode'],x:.35,y:.5,lp:'a'},
 edit:{l:['Edit','files'],x:.5,y:.5,lp:'a'},
 hook:{l:['Format','hook'],x:.64,y:.5,lp:'a'},
 test:{l:['Run','tests'],x:.78,y:.5,lp:'a'},
 done:{l:['Commit'],x:.93,y:.5,lp:'a'},
 explore:{l:['Explore','subagent'],x:.275,y:.84,lp:'b'},
 iter:{l:['Fix from','failures'],x:.64,y:.84,lp:'b'}},
 lines:[
  {pts:['load',[.2,.84],'explore',[.35,.84],'plan'],kind:'branch'},
  {pts:['edit',[.5,.84],'iter',[.78,.84],'test'],kind:'branch'},
  {pts:['task','load','plan','edit','hook','test','done'],kind:'main'}]},
cases:[
{n:'Multi-file migration',steps:[
 {s:'task',t:'A change that crosses 30 files',b:'Move authentication from server sessions to JWT. It touches many files and has several valid designs, so it is a task for plan mode.',c:'> Migrate auth from server sessions to JWT.\n  Keep the public API of src/auth/index.ts.',d:[['D3','Plan mode vs direct execution']],im:['session',['plan'],'The session starts in <b>plan mode</b>: Claude reads and proposes, but edits nothing until you approve.']},
 {s:'load',t:'Project memory loads before any work',b:'Claude Code reads the user CLAUDE.md, then the project CLAUDE.md and any rules without a paths filter. Team conventions live in the committed project file, so everyone gets them.',c:'loaded: ~/.claude/CLAUDE.md       (personal)\nloaded: ./CLAUDE.md               (project, in git)\nimport: @docs/architecture.md',d:[['D3','CLAUDE.md hierarchy']],im:['claudemd',['proj'],'The <b>project CLAUDE.md</b> is committed to git. Its <b>@docs/architecture.md</b> import pulls in module boundaries without pasting them in.']},
 {s:'explore',t:'Explore in a fork and keep the main context clean',b:'The /map-usages skill runs in a forked Explore subagent. It reads 30 files and hands back a 12-line table, so the main session keeps its space for the plan.',c:'> /map-usages getSession\n  forked Explore agent: read 30 files\n  returned: 12-line table of file, line, usage',d:[['D5','Context isolation'],['D3','Skills']],x:'Reading all 30 files in the main session. The context fills with detail and earlier instructions get crowded out.',im:['skill',['fork','skill'],'<b>context: fork</b> with <b>agent: Explore</b> runs the skill in a separate read-only subagent. Only its short summary comes back.']},
 {s:'plan',t:'Plan, review, then approve',b:'In plan mode Claude proposes the file list and the order of changes. You check the design before a single file changes, then approve to start editing.',c:'Plan (Claude):\n 1. src/auth/token.ts      new: sign/verify JWT\n 2. src/auth/index.ts      swap session calls\n 3. src/api/** (14 files)  read user from token\n ...\nApprove? yes',d:[['D3','Plan mode']],x:'Starting edits straight away on an architectural change, then backing out half-done work across many files.',im:['session',['plan'],'Plan mode first; approving the plan is what lets edits start.']},
 {s:'edit',t:'Test files pull in their own rules',b:'When Claude edits a test file, the testing rule loads because its paths glob matches. Rules for files spread across the repo live in one place.',c:'edit: src/api/__tests__/login.test.ts\nloaded rule: .claude/rules/testing.md (paths match)',d:[['D3','Path-scoped rules']],im:['rules',['paths','rule'],'The <b>paths</b> frontmatter makes this rule load only when Claude works on matching files.']},
 {s:'hook',t:'Every edit is formatted by a hook',b:'A PostToolUse hook on Edit|Write runs Prettier on the changed file after each edit. Formatting is guaranteed rather than requested.',c:'PostToolUse (Edit) -> prettier --write src/auth/token.ts\nPostToolUse (Edit) -> prettier --write src/auth/index.ts',d:[['D3','Hooks for deterministic steps']],x:'Writing "always run prettier" in CLAUDE.md. Instructions are followed most of the time; hooks run every time.',im:['settings',['hook'],'The hook reads the tool call as JSON on stdin and formats the file it names. It runs after every Edit or Write.']},
 {s:'test',blk:'Tests failing',t:'Three tests fail',b:'Claude runs the test suite itself. The allow list in settings lets npm test run without a permission prompt.',c:'> npm test\n  FAIL refresh.test.ts  expected 401, received 500\n  FAIL logout.test.ts   expected 204, received 500\n  FAIL me.test.ts       expected 401, received 500',d:[['D3','Iterative refinement']],im:['settings',['perm'],'<b>permissions.allow</b> pre-approves the test command; <b>deny</b> keeps .env unreadable.']},
 {s:'iter',t:'Feed back the exact failure',b:'The follow-up names the failing tests, the expected and actual results, and the constraint: fix the code, not the tests.',c:'> These 3 tests fail: expected 401 for an expired\n  token, got 500. Fix the handler, not the tests.\n  Re-run npm test until all pass.',d:[['D3','Iterative refinement'],['D4','Concrete feedback']],x:'A vague follow-up like "still broken, fix it", which gives Claude nothing new to work with.',im:['session',['iter'],'Concrete inputs, expected vs actual output, and a constraint. This is the refinement loop the exam looks for.']},
 {s:'done',t:'Compact, then commit',b:'Before the next task, /compact keeps the plan and the list of changed files and drops the noise from the long session.',c:'> /compact keep the migration plan and changed files\ngit commit -am "Move auth to JWT"',d:[['D5','Managing long sessions']],im:['session',['compact','done'],'<b>/compact</b> with instructions says what the summary must keep.']}]},
{n:'One-line bug fix',steps:[
 {s:'task',t:'A small, well-specified fix',b:'One function, one file, a clear expected result. Plan mode would add a review round with nothing to decide, so run directly.',c:'claude "paginate() drops the last item when\n  total % pageSize == 0. Fix it and add a test."',d:[['D3','Direct execution']],x:'Using plan mode for everything. It slows simple, clear changes down for no benefit.',im:['session',['direct'],'No plan mode: the task is small, local and fully specified.']},
 {s:'load',t:'Memory says how to verify the fix',b:'The project CLAUDE.md lists the test command, so Claude can check its own work without asking.',c:'CLAUDE.md -> "npm test runs Vitest"',d:[['D3','CLAUDE.md content']],im:['claudemd',['test'],'Build and test commands belong in project memory.']},
 {s:'edit',t:'A concrete example in the prompt',b:'The prompt gives a failing input and the expected output: total 20, page size 10 should give 2 full pages. A worked example beats a description.',c:'input:    total=20, pageSize=10\nexpected: 2 pages of 10\nactual:   page 2 has 9 items',d:[['D4','Concrete examples']],im:['session',['direct'],'Input, expected output and actual output, all in the first prompt.']},
 {s:'test',t:'Tests run without a prompt',b:'npm test is on the allow list, so Claude can run it straight away. Reading .env stays denied.',c:'> npm test\n  PASS list.test.ts (12 tests)',d:[['D3','Permissions']],im:['settings',['perm'],'Allow the routine commands and deny the sensitive files.']},
 {s:'done',t:'Commit',b:'One file changed, one test added, done in a single pass.',c:'git commit -am "Fix paginate() off-by-one"',d:[['D3','Direct execution']],im:['session',['done'],'Same commit step as the big migration.']}]},
{n:'New teammate',steps:[
 {s:'task',t:'A teammate\'s tests come out in the wrong style',b:'Same repo, same prompt. Their generated tests use Jest globals and fetch stubs; the team uses Vitest and msw.',c:'> Write tests for src/billing/invoice.ts\n  describe(...) with jest.fn() and global fetch stubs',d:[['D3','CLAUDE.md hierarchy']],im:['user',['user'],'This is where the testing rules were kept: one developer\'s user file.']},
 {s:'load',blk:'Rule not loaded',t:'The rules lived in one person\'s user file',b:'~/.claude/CLAUDE.md is personal and never leaves that machine. The teammate\'s Claude Code never saw the testing rules.',c:'teammate loaded: ./CLAUDE.md\nnot loaded:      alice:~/.claude/CLAUDE.md',d:[['D3','User vs project memory']],x:'Asking each teammate to copy the rules into their own user file. The copies drift apart.',im:['user',['user'],'User memory is for personal preferences. Team rules here reach nobody else.']},
 {s:'load',t:'Move team rules into the repo',b:'The testing rules go into .claude/rules/testing.md, committed to git, with a paths glob so they load only for test files.',c:'git mv rules -> .claude/rules/testing.md\npaths: "**/*.test.ts", "**/__tests__/**"',d:[['D3','Path-scoped rules']],x:'Adding a CLAUDE.md in every test folder. Tests live all over the tree; one glob covers them all.',im:['rules',['paths','rule'],'One committed file, scoped by glob, shared by everyone.']},
 {s:'edit',t:'Rules load the moment a test file is touched',b:'When Claude opens invoice.test.ts the rule loads, and the new tests use Vitest and msw.',c:'edit: src/billing/__tests__/invoice.test.ts\nloaded rule: .claude/rules/testing.md',d:[['D5','Loading context only when needed']],im:['rules',['rule'],'The rule body is short and specific: framework, naming, mocking.']},
 {s:'done',t:'Same result for everyone',b:'Every teammate now gets the same tests, because the rules ship with the code.',c:'git commit -am "Add invoice tests"',d:[['D3','Shared configuration']],im:['claudemd',['proj'],'Project memory and rules are versioned with the code.']}]}],
files:{
claudemd:{n:'CLAUDE.md',lang:'md',src:`<!-- Exam D3. Team standards live in this file, committed with the repo.
     ~/.claude/CLAUDE.md is one person and one machine; a new teammate never
     loads it. Rules that apply only to some paths go in .claude/rules with
     a paths glob, not a CLAUDE.md in every folder. Formatting after each
     edit is a PostToolUse hook in settings.json, not a sentence here. -->

# Acme Web: project memory (committed, shared by the team)  ⟦proj⟧

## Commands
- \`npm test\` runs Vitest; \`npm run lint\` runs ESLint  ⟦test⟧
- \`npm run dev\` starts the app on port 3000

## Conventions  ⟦proj⟧
- TypeScript strict mode; no \`any\`  ⟦proj⟧
- API handlers live in src/api/, one file per route  ⟦proj⟧
- Money is integer cents, never floats  ⟦proj⟧

See @docs/architecture.md for module boundaries.  ⟦proj⟧`},
user:{n:'~/.claude/CLAUDE.md',lang:'md',src:`<!-- Exam D3. Personal memory only. The testing rules below are in the
     wrong file on purpose: teammates never load ~/.claude/CLAUDE.md.
     Shared conventions belong in the project CLAUDE.md or .claude/rules. -->

# Personal preferences (this machine only, never shared)  ⟦user⟧
- Summarise what you changed in two lines at the end  ⟦user⟧
- I run commands with pnpm when I type them myself  ⟦user⟧

# Testing rules (WRONG PLACE: teammates never load this file)  ⟦user⟧
- Use Vitest, never Jest globals  ⟦user⟧
- Mock the network with msw  ⟦user⟧`},
rules:{n:'.claude/rules/testing.md',lang:'md',src:`---  ⟦paths⟧
paths:  ⟦paths⟧
  - "**/*.test.ts"  ⟦paths⟧
  - "**/__tests__/**"  ⟦paths⟧
---  ⟦paths⟧
<!-- Exam D3. One rules file, loaded only when the path matches. A CLAUDE.md
     in every test folder still misses tests that live somewhere else, and
     it loads those rules into sessions that are not editing tests (D5). -->
# Testing rules  ⟦rule⟧
- Use Vitest \`describe\` and \`it\`, never Jest globals  ⟦rule⟧
- One behaviour per test, named "does X when Y"  ⟦rule⟧
- Mock the network with msw, not fetch stubs  ⟦rule⟧`},
settings:{n:'.claude/settings.json',lang:'json',src:`{
  "_exam": "D3. Format-on-edit is this PostToolUse hook, not a CLAUDE.md line. Allow npm test; deny .env so a session cannot read secrets.",
  "permissions": {  ⟦perm⟧
    "allow": ["Bash(npm test *)", "Bash(npm run lint)"],  ⟦perm⟧
    "deny": ["Read(./.env)", "Read(./.env.*)"]  ⟦perm⟧
  },  ⟦perm⟧
  "hooks": {  ⟦hook⟧
    "PostToolUse": [  ⟦hook⟧
      {  ⟦hook⟧
        "matcher": "Edit|Write",  ⟦hook⟧
        "hooks": [  ⟦hook⟧
          {  ⟦hook⟧
            "type": "command",  ⟦hook⟧
            "command": "jq -r '.tool_input.file_path' | xargs npx prettier --write"  ⟦hook⟧
          }  ⟦hook⟧
        ]  ⟦hook⟧
      }  ⟦hook⟧
    ]  ⟦hook⟧
  }  ⟦hook⟧
}`},
skill:{n:'.claude/skills/map-usages/SKILL.md',lang:'md',src:`---  ⟦skill⟧
name: map-usages  ⟦skill⟧
description: Find every place a symbol is used and return a short table.  ⟦skill⟧
  Use before changes that touch many files.  ⟦skill⟧
argument-hint: [symbol]  ⟦skill⟧
context: fork  ⟦fork⟧
agent: Explore  ⟦fork⟧
allowed-tools: Read Grep Glob  ⟦fork⟧
---  ⟦skill⟧
<!-- Exam D3 and D5. A skill is the reusable prompt. context: fork above runs
     it in its own session (agent: Explore) and returns the short table, so a
     large search does not fill the main conversation. allowed-tools keeps
     it to Read, Grep, and Glob. -->
Find all usages of $ARGUMENTS in src/.  ⟦skill⟧
Return a table of file, line and how it is used, at most 40 lines.  ⟦fork⟧
Do not propose changes.`},
session:{n:'session.sh',lang:'sh',src:`# Exam D3 and D5. Two ways to start, chosen by the task, not by habit.
# A is many files and an open design: plan mode. Explore with the forked
# skill, propose the files, wait for approval, then edit. When tests fail,
# quote the expected and actual result and say what must not change.
# "Still broken, try again" does not converge. /compact keeps the plan
# when the session gets long, instead of starting over or stuffing more in.
# B is one clear bug with an example: skip plan mode and edit directly.
# A. Multi-file migration: explore, plan, then execute
claude --permission-mode plan  ⟦plan⟧
> /map-usages getSession  ⟦explore⟧
> Migrate auth from server sessions to JWT. Keep the public  ⟦plan⟧
  API of src/auth/index.ts. List each file you will change and why.  ⟦plan⟧
  (Claude proposes a plan; you review it, then approve)  ⟦plan⟧
# Approving the plan starts editing; the hook formats each edit
> npm test  ⟦test⟧
  3 failed: refresh.test.ts expected 401, received 500  ⟦test⟧
> These 3 tests fail: expected 401 for an expired token, got 500.  ⟦iter⟧
  Fix the handler, not the tests. Re-run npm test until all pass.  ⟦iter⟧
> /compact keep the migration plan and the list of changed files  ⟦compact⟧
git commit -am "Move auth to JWT"  ⟦done⟧

# B. Small, clear fix: no plan mode
claude "paginate() in src/api/list.ts drops the last item when  ⟦direct⟧
  total % pageSize == 0. For total=20, pageSize=10 expect 2 full  ⟦direct⟧
  pages. Fix it and add that case as a test."  ⟦direct⟧`}},
traps:[
 ['Team coding standards','Put them in ~/.claude/CLAUDE.md','Project CLAUDE.md or .claude/rules, committed to git','D3',[2,2]],
 ['Conventions for test files all over the repo','A CLAUDE.md in every test folder','One .claude/rules file with a paths glob','D3',[2,2]],
 ['Architectural change across many files','Start editing directly','Plan mode: explore, propose, review, then execute','D3',[0,3]],
 ['Small, clear bug fix','Plan mode for everything','Direct execution with a concrete example','D3',[1,0]],
 ['Format code after every edit','An instruction in CLAUDE.md','PostToolUse hook in .claude/settings.json','D3',[0,5]],
 ['Exploring a large codebase','Read every file in the main session','A forked Explore skill that returns a summary','D5',[0,2]],
 ['Fixes that do not converge','"Still broken, try again"','Exact failing tests, expected vs actual, and constraints','D3',[0,7]]],
quiz:[
 {q:'Claude follows the team\'s testing conventions for one developer but not for anyone else. What is the most likely cause and fix?',o:['The others need a newer model; upgrade them','The conventions are in that developer\'s ~/.claude/CLAUDE.md; move them into project memory committed to git','Add the conventions to every prompt','Put them in CLAUDE.local.md'],a:1,w:'User memory never leaves one machine. Team conventions belong in the project CLAUDE.md or .claude/rules, versioned with the code.',lang:'md',bad:'# ~/.claude/CLAUDE.md  (only on Alice\'s laptop)\n- Use Vitest, never Jest globals',good:'# ./CLAUDE.md  (committed to git)\n## Testing\n- Use Vitest, never Jest globals',go:[2,1]},
 {q:'Test files live in many folders across the repo. How should you give Claude test-specific conventions?',o:['A CLAUDE.md in every folder that contains tests','A .claude/rules file with a paths glob such as "**/*.test.ts"','Put every convention in the root CLAUDE.md','Paste the conventions into each prompt'],a:1,w:'Path-scoped rules load only when Claude touches matching files, wherever they are. Per-directory CLAUDE.md files can\'t follow files spread across the tree.',lang:'md',bad:'src/api/__tests__/CLAUDE.md\nsrc/billing/__tests__/CLAUDE.md\nsrc/auth/__tests__/CLAUDE.md   # ...and 20 more copies',good:'---\npaths:\n  - "**/*.test.ts"\n  - "**/__tests__/**"\n---\n# Testing rules\n- Use Vitest describe and it',go:[2,2]},
 {q:'You need to split a monolith into three modules, touching about 40 files. Several designs are possible. How should you run it?',o:['Direct execution with a long, detailed prompt','Plan mode: let Claude explore and propose, review the plan, then execute','One file at a time in separate sessions','Auto-accept edits so it finishes faster'],a:1,w:'Large, ambiguous, multi-file changes call for plan mode, so the design is agreed before files change.',lang:'sh',bad:'claude --permission-mode acceptEdits "Split src/ into modules"',good:'claude --permission-mode plan\n> Split src/ into billing, auth and api modules.\n  List each file you will move and why. Wait for approval.',go:[0,3]},
 {q:'Generated code must always be formatted with Prettier. What is the most reliable way?',o:['Add "always run prettier" to CLAUDE.md','A PostToolUse hook on Edit|Write that runs Prettier on the changed file','Ask for formatting at the end of each session','A slash command that formats on request'],a:1,w:'Hooks run deterministically on every matching tool call. Instructions are followed most of the time.',bl:'md',gl:'json',bad:'## Style\n- ALWAYS run prettier after editing a file!',good:'"PostToolUse": [{\n  "matcher": "Edit|Write",\n  "hooks": [{"type": "command",\n    "command": "jq -r \'.tool_input.file_path\' | xargs npx prettier --write"}]\n}]',go:[0,5]},
 {q:'Exploring an unfamiliar codebase fills the session\'s context before the real work starts. What helps most?',o:['Switch to a model with a bigger context window','Run the exploration in a forked Explore subagent that returns a short summary','Run /clear after every few files','Paste the important files into the prompt'],a:1,w:'A forked subagent reads in its own context and returns only what matters, so the main session stays focused.',lang:'md',bad:'> Read every file in src/ so you understand the code base',good:'---\ncontext: fork\nagent: Explore\nallowed-tools: Read Grep Glob\n---\nFind all usages of $ARGUMENTS. Return a table, at most 40 lines.',go:[0,2]},
 {q:'Claude\'s fix still fails two tests after three tries. What is the best next prompt?',o:['"It\'s still broken, please try again"','The failing test names, expected vs actual output, and "fix the code, not the tests"','Start a new session and ask again','Ask Claude to think harder'],a:1,w:'Iterative refinement works when each round adds concrete information: inputs, expected outputs and constraints.',lang:'sh',bad:'> still broken, fix it',good:'> refresh.test.ts: expected 401 for an expired token, got 500.\n  Fix the handler, not the tests. Re-run npm test until all pass.',go:[0,7]}]
});
