// Scenario 5 data for the CCA Scenario Lab. Code in `files` is tagged with ⟦tags⟧ that steps highlight.
(window.SCN=window.SCN||[]).push({
n:5,shuffle:true,slug:'05-claude-code-ci',title:'Claude Code for continuous integration',short:'CI review',
sub:'Claude Code reviews every pull request in GitHub Actions, headless, and posts structured findings. Follow a clean run, a review nobody trusts and a 40-file pull request.',
dom:['D3','D4'],
map:{st:{
 push:{l:['PR','opened'],x:.06,y:.5,lp:'a'},
 ci:{l:['CI job','(claude -p)'],x:.2,y:.5,lp:'a'},
 ctx:{l:['Criteria','& context'],x:.34,y:.5,lp:'a'},
 review:{l:['Review','pass'],x:.48,y:.5,lp:'a'},
 parse:{l:['Parse','JSON'],x:.62,y:.5,lp:'a'},
 post:{l:['Post','comments'],x:.77,y:.5,lp:'a'},
 gate:{l:['Merge','gate'],x:.93,y:.5,lp:'a'},
 perfile:{l:['Per-file','passes'],x:.41,y:.84,lp:'b'},
 integ:{l:['Cross-file','pass'],x:.55,y:.84,lp:'b'}},
 lines:[
  {pts:['ctx',[.34,.84],'perfile','integ',[.62,.84],'parse'],kind:'branch'},
  {pts:['push','ci','ctx','review','parse','post','gate'],kind:'main'}]},
cases:[
{n:'Small PR',steps:[
 {s:'push',t:'A pull request triggers the review',b:'The workflow runs on every pull request. Nobody starts it by hand.',c:'on: pull_request\n  PR #418 "Add refund endpoint" (3 files)',d:[['D3','CI integration']],im:['workflow',['trigger'],'The <b>pull_request</b> trigger starts the job.']},
 {s:'ci',t:'Headless with -p',b:'In CI there is no one to type. The -p flag runs one prompt, prints the result and exits.',c:'claude -p "$(cat .github/review-prompt.md)" ...\n  (non-interactive; exits when done)',d:[['D3','Print mode (-p)']],x:'Running claude without -p in the job. It waits for input and the job hangs until it times out.',im:['workflow',['p'],'<b>-p</b> makes Claude Code non-interactive.']},
 {s:'ctx',t:'Project context comes from CLAUDE.md',b:'The repo\'s CLAUDE.md tells the CI run what matters here: money in integer cents, API changes need a version bump, style is the linter\'s job.',c:'loaded: ./CLAUDE.md\n  "Money is integer cents everywhere."',d:[['D3','CLAUDE.md in CI']],im:['claudemd',['ci'],'Rules the reviewer must know, kept in the repo.']},
 {s:'review',t:'Tools limited to reading',b:'The review run can read and search the code and run git diff, nothing else. It has a turn limit, so a confused run ends.',c:'--allowedTools "Read" "Grep" "Glob" "Bash(git diff *)"\n--max-turns 20',d:[['D3','Restricting tools in CI']],im:['workflow',['tools'],'<b>--allowedTools</b> and <b>--max-turns</b> bound the run.']},
 {s:'parse',t:'Machine-readable output',b:'--output-format json with --json-schema makes the result valid JSON in a fixed shape, so a script can read it.',c:'--output-format json\n--json-schema "$(cat .github/review-schema.json)"\n-> review.json',d:[['D4','Structured output']],x:'Parsing free-text review comments with regular expressions.',im:['workflow',['json'],'The schema fixes the shape of every finding.']},
 {s:'post',t:'Post each finding on the PR',b:'A short script reads the structured findings and posts one comment per finding.',c:'gh pr comment ... "src/api/refund.ts:41 high bug:\n  amount parsed with parseInt; 12.50 becomes 12"',d:[['D4','Structured output']],im:['post',['parse','post'],'The script reads <b>structured_output</b> and never parses prose.']},
 {s:'gate',t:'High-severity findings block the merge',b:'The job fails when there is a high finding, so the PR can\'t merge until it\'s fixed or overridden.',c:'1 high finding -> exit 1 -> check failed',d:[['D3','CI gating']],im:['post',['gate'],'The exit code is the merge gate.']}]},
{n:'Noisy reviews',steps:[
 {s:'push',t:'A PR opens',b:'Same workflow, an earlier version of the prompt.',c:'PR #377 "Update checkout copy" (5 files)',d:[['D3','CI integration']],im:['workflow',['trigger'],'Same trigger.']},
 {s:'review',blk:'Ignored by developers',t:'38 comments, mostly style',b:'The old prompt said only "Review this PR carefully and be thorough." Developers stopped reading the comments, including the two real bugs.',c:'38 findings: 31 naming/style, 5 "consider ...",\n             2 real bugs',d:[['D4','Explicit criteria']],x:'Adding "be conservative" or "only report important issues". Vague words don\'t change precision.',im:['prompt',['crit'],'The fix is the explicit criteria below: what to report and what to skip.']},
 {s:'ctx',t:'Say exactly what to report and what to skip',b:'The prompt lists the categories that matter and the ones to skip, because a linter already covers them.',c:'Report: bugs, security, breaking API changes\nSkip:   style, naming, formatting, taste',d:[['D4','Explicit criteria']],im:['prompt',['crit'],'Concrete categories replace "be thorough".']},
 {s:'review',t:'Severity defined, with examples',b:'Each severity level has a definition, and there are two short examples: one finding worth reporting and one to skip.',c:'high = will break production\nmedium = wrong in an edge case\n+ 1 example to report, 1 example to skip',d:[['D4','Few-shot examples']],im:['prompt',['sev','few'],'Definitions plus <b>examples</b> calibrate what counts.']},
 {s:'post',t:'No repeats on the next push',b:'Findings already posted are passed in, so a re-run after a new commit doesn\'t post the same comments again.',c:'prior.json: 2 findings already posted\nthis run:   0 new findings',d:[['D5','Carrying prior results']],x:'Posting the full list again on every push, so the PR fills with duplicates.',im:['prompt',['dedupe'],'Prior findings go into the prompt.']}]},
{n:'40-file PR',steps:[
 {s:'push',t:'A 40-file refactor',b:'A large PR that moves billing code into its own module.',c:'PR #455 "Extract billing module" (40 files)',d:[['D3','CI integration']],im:['workflow',['trigger'],'Same trigger.']},
 {s:'ci',t:'A fresh session reviews',b:'The review runs in a new session, not the one that wrote the code, so it doesn\'t inherit the author\'s assumptions.',c:'generator session: wrote the refactor\nreviewer session:  new, sees only the diff and repo',d:[['D4','Independent review instance']],x:'Asking the session that wrote the code to review its own work.',im:['big',['fresh'],'An independent instance catches what the author missed.']},
 {s:'perfile',t:'One focused pass per file',b:'A single pass over 40 files gives shallow, uneven findings. Each file gets its own pass with the same criteria.',c:'40 passes x 1 file each\n-> reviews/<file>.json',d:[['D4','Multi-pass review']],x:'One giant pass, perhaps with a larger context window.',im:['big',['perfile'],'A loop over changed files, same prompt and schema.']},
 {s:'integ',t:'Then one pass across files',b:'A second kind of pass looks only for problems that span files: changed signatures, broken callers, data flow.',c:'cross-file pass reads reviews/*.json + pr.diff\n-> 1 finding: invoice() signature changed,\n   2 callers not updated',d:[['D4','Multi-pass review']],im:['big',['integ'],'The integration pass looks for what per-file passes cannot see.']},
 {s:'parse',t:'Same schema for every pass',b:'All passes use the same JSON schema, so the merge step can combine them.',c:'41 JSON files, one shape',d:[['D4','Structured output']],im:['schema',['schema','sev'],'One schema, reused by every pass.']},
 {s:'post',t:'Post the combined findings',b:'One script posts everything.',c:'posted: 4 findings (1 cross-file)',d:[['D4','Structured output']],im:['post',['post'],'Same posting script.']},
 {s:'gate',t:'Gate on severity',b:'The cross-file break is high severity, so the merge waits.',c:'exit 1 -> check failed',d:[['D3','CI gating']],im:['post',['gate'],'Same gate.']}]}],
files:{
workflow:{n:'.github/workflows/claude-review.yml',lang:'yaml',src:`# Exam D3 and D4. claude -p is print mode: one prompt, then the process exits.
# Without -p the job hangs waiting for a person who is not there.
# --output-format json and --json-schema are how a script reads the review.
# Regex over the prose is the trap.
# --allowedTools is the CI permission boundary. Project rules stay in CLAUDE.md,
# not pasted into this workflow file.
name: claude-review
on:  ⟦trigger⟧
  pull_request:  ⟦trigger⟧
jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - run: npm install -g @anthropic-ai/claude-code
      - name: Review the diff
        env:
          ANTHROPIC_API_KEY: \${{ secrets.ANTHROPIC_API_KEY }}
        run: |
          git diff origin/\${{ github.base_ref }}...HEAD > pr.diff
          claude -p "$(cat .github/review-prompt.md)" \\  ⟦p⟧
            --output-format json \\  ⟦json⟧
            --json-schema "$(cat .github/review-schema.json)" \\  ⟦json⟧
            --allowedTools "Read" "Grep" "Glob" "Bash(git diff *)" \\  ⟦tools⟧
            --max-turns 20 \\  ⟦tools⟧
            > review.json  ⟦json⟧
      - name: Post findings and gate the merge
        env:
          GH_TOKEN: \${{ github.token }}
        run: python .github/post_findings.py review.json`},
prompt:{n:'.github/review-prompt.md',lang:'md',src:`<!-- Exam D4 and D5. "Be conservative" or "only important issues" does not
     cut false positives. Name what to report, what to skip, what high and
     medium mean, and show one example of each. prior.json is the previous
     run so a re-run does not post the same comment again. -->

Review the changes in pr.diff for this repository.  ⟦crit⟧
Report only:  ⟦crit⟧
- bugs: wrong results, crashes, data loss, race conditions  ⟦crit⟧
- security: injection, auth bypass, secrets in code  ⟦crit⟧
- breaking API changes without a version bump  ⟦crit⟧
Do not report style, naming or formatting (the linter covers them),  ⟦crit⟧
or suggestions that are a matter of taste.  ⟦crit⟧

Severity: "high" = will break production; "medium" = wrong in an  ⟦sev⟧
edge case. Skip anything lower.  ⟦sev⟧

Report this kind of finding:  ⟦few⟧
  src/api/refund.ts:41, high, bug:  ⟦few⟧
  "amount is parsed with parseInt, so 12.50 becomes 12"  ⟦few⟧
Skip this kind:  ⟦few⟧
  "consider renaming x to refundAmount"  ⟦few⟧

Findings already posted on this PR are in prior.json. Do not repeat them.  ⟦dedupe⟧`},
schema:{n:'.github/review-schema.json',lang:'json',src:`{  ⟦schema⟧
  "_exam": "D4. post_findings.py reads structured_output, which matches this schema. Do not regex the review text.",
  "type": "object",  ⟦schema⟧
  "properties": {
    "findings": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "file": { "type": "string" },  ⟦schema⟧
          "line": { "type": "integer" },  ⟦schema⟧
          "severity": { "enum": ["high", "medium"] },  ⟦sev⟧
          "category": { "enum": ["bug", "security", "breaking-change"] },  ⟦schema⟧
          "explanation": { "type": "string" }  ⟦schema⟧
        },
        "required": ["file", "line", "severity", "category", "explanation"]  ⟦schema⟧
      }
    }
  },
  "required": ["findings"]  ⟦schema⟧
}`},
post:{n:'.github/post_findings.py',lang:'py',src:`"""Post the review and fail the check on a high finding. Exam D3 and D4.

review.json is the stdout of claude -p --output-format json --json-schema.
The validated object is structured_output. Parsing the prose with a regex
is the trap: the wording changes and the gate silently stops working.

exit 1 when any finding is high, so the merge check fails. Medium findings
are comments only. The reviewer that produced this file is a fresh session,
not the session that wrote the pull request (D4).
"""
import json
import shutil
import subprocess
import sys

result = json.load(open(sys.argv[1]))  ⟦parse⟧
# With --json-schema, the validated object is in structured_output  ⟦parse⟧
findings = result["structured_output"]["findings"]  ⟦parse⟧

for f in findings:  ⟦post⟧
    body = f"{f['file']}:{f['line']} {f['severity']} {f['category']}: {f['explanation']}"  ⟦post⟧
    if shutil.which("gh"):  ⟦post⟧
        subprocess.run(["gh", "pr", "comment", "--body", body], check=True)  ⟦post⟧
    else:  ⟦post⟧
        print(body)  ⟦post⟧

high = [f for f in findings if f["severity"] == "high"]  ⟦gate⟧
sys.exit(1 if high else 0)  # a high finding fails the check  ⟦gate⟧`},
claudemd:{n:'CLAUDE.md',lang:'md',src:`<!-- Exam D3. The CI job and a local session both load this file from the
     repo. A long prompt buried in the workflow drifts from these rules, and
     the interactive sessions never see it. -->

# Notes for Claude, also used by the CI review  ⟦ci⟧
- Tests: \`npm test\`. Lint runs separately, so don't review style.  ⟦ci⟧
- Money is integer cents everywhere. A float for money is a bug.  ⟦ci⟧
- Public API lives in src/api/. Changes there need a version bump.  ⟦ci⟧`},
big:{n:'.github/review_large_pr.sh',lang:'sh',src:`# Exam D4. A 40-file pull request is not one pass with a bigger context.
# One fresh claude -p per file, then one pass that only looks for problems
# that span files (a signature changed, a caller not updated).
# Each call is a new session. The session that wrote the code does not review it.
# Large PRs: one focused pass per file, then one cross-file pass  ⟦perfile⟧
# Each claude -p call is a fresh session, not the one that wrote the code  ⟦fresh⟧
SCHEMA="$(cat .github/review-schema.json)"
mkdir -p reviews
for f in $(git diff --name-only origin/main...HEAD); do  ⟦perfile⟧
  git diff origin/main...HEAD -- "$f" > one.diff  ⟦perfile⟧
  claude -p "Review one.diff (file $f) with the rules in .github/review-prompt.md" \\  ⟦perfile⟧
    --output-format json --json-schema "$SCHEMA" \\  ⟦perfile⟧
    > "reviews/$(echo "$f" | tr / _).json"  ⟦perfile⟧
done
claude -p "Read reviews/*.json and pr.diff. Report only problems that span  ⟦integ⟧
files: changed signatures, callers not updated, broken data flow." \\  ⟦integ⟧
  --output-format json --json-schema "$SCHEMA" > reviews/cross-file.json  ⟦integ⟧`}},
traps:[
 ['Running Claude Code in CI','Plain interactive claude','claude -p (print mode)','D3',[0,1]],
 ['Reading the results in a script','Regex over review prose','--output-format json with --json-schema','D4',[0,4]],
 ['Too many false positives','"Be conservative" or "only important issues"','Explicit report and skip lists, severity definitions, examples','D4',[1,2]],
 ['A 40-file pull request','One pass with a bigger context','Per-file passes plus a cross-file pass','D4',[2,2]],
 ['Who reviews the code','The session that wrote it','A fresh, independent session','D4',[2,1]],
 ['Duplicate comments on re-runs','Post everything again','Pass prior findings in and tell Claude not to repeat them','D5',[1,4]],
 ['Project rules for the reviewer','A long prompt inside the workflow file','CLAUDE.md in the repo','D3',[0,2]]],
quiz:[
 {q:'A GitHub Actions job running Claude Code hangs until it times out. What is the most likely cause?',o:['The API key is missing','The command runs without -p, so Claude Code waits for interactive input','The runner has too little memory','The diff is too large'],a:1,w:'-p runs a single prompt non-interactively and exits. Without it, Claude Code starts an interactive session.',lang:'sh',bad:'claude "Review this PR"',good:'claude -p "Review this PR" --output-format json',go:[0,1]},
 {q:'A script that posts review comments keeps breaking on changes in Claude\'s wording. What should you change?',o:['Use more robust regular expressions','Use --output-format json with --json-schema and read the structured result','Ask Claude to "always use the same format"','Post the raw text as one comment'],a:1,w:'A schema makes the output machine-readable and consistent, so the script never parses prose.',lang:'sh',bad:'claude -p "Review the diff" > review.txt\ngrep -E "^(\\w+\\.ts):([0-9]+)" review.txt',good:'claude -p "Review the diff" --output-format json \\\n  --json-schema "$(cat .github/review-schema.json)" > review.json',go:[0,4]},
 {q:'Developers have stopped reading the automated review because most comments are about style. What is the best fix?',o:['Add "be conservative" to the prompt','Lists of what to report and what to skip, severity definitions, and an example of each','Only post findings the model rates above 90% confidence','Review only every other PR'],a:1,w:'Precision improves with explicit criteria and examples. Vague instructions and self-rated confidence don\'t change what the model counts as a finding.',lang:'md',bad:'Review this PR carefully. Be conservative and only report\nimportant issues.',good:'Report only: bugs, security, breaking API changes.\nDo not report style, naming or formatting.\nSeverity: "high" = will break production.\nSkip this kind: "consider renaming x to refundAmount"',go:[1,2]},
 {q:'Reviews of a 40-file pull request are shallow and miss a broken caller in another file. What should change?',o:['Use a model with a larger context window','Review each file in its own pass, then run one pass for cross-file issues','Ask the author to split the PR','Raise --max-turns'],a:1,w:'Per-file passes keep attention on each file; a separate integration pass catches problems that span files.',lang:'sh',bad:'claude -p "Review all 40 files in pr.diff"',good:'for f in $(git diff --name-only origin/main...HEAD); do\n  claude -p "Review the diff for $f" ...\ndone\nclaude -p "Report only problems that span files" ...',go:[2,2]},
 {q:'The same Claude session generates code and then reviews it, and the review rarely finds problems. What is the better design?',o:['Ask the session to review more critically','Run the review in a separate, fresh session','Review twice in the same session','Add a self-check step before the review'],a:1,w:'A fresh instance has no stake in the earlier reasoning and is better at spotting its mistakes.',lang:'sh',bad:'> Now review the code you just wrote.',good:'# new job, new session: sees only the diff and the repo\nclaude -p "$(cat .github/review-prompt.md)" --output-format json ...',go:[2,1]},
 {q:'Every new commit on a PR re-runs the review, and the same comments get posted again. How do you stop the duplicates?',o:['Disable reviews after the first commit','Pass the findings already posted into the prompt and tell Claude not to repeat them','Delete old comments before each run','Lower the severity threshold'],a:1,w:'Give the reviewer the prior findings as context so it reports only what is new.',lang:'md',bad:'Review the changes in pr.diff.',good:'Review the changes in pr.diff.\nFindings already posted on this PR are in prior.json.\nDo not repeat them.',go:[1,4]}]
});
