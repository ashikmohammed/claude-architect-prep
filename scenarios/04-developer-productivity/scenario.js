// Scenario 4 data for the CCA Scenario Lab. Code in `files` is tagged with ⟦tags⟧ that steps highlight.
(window.SCN=window.SCN||[]).push({
n:4,shuffle:true,slug:'04-developer-productivity',title:'Developer productivity with Claude',short:'Dev tools',
sub:'Developers use Claude Code with its built-in tools, a team MCP server for tickets, and skills for routine work. Follow a code question, a ticket fix and a release-notes run.',
dom:['D1','D2','D3'],
map:{st:{
 ask:{l:['Developer','asks'],x:.06,y:.5,lp:'a'},
 glob:{l:['Find files','(Glob)'],x:.2,y:.5,lp:'a'},
 grep:{l:['Search code','(Grep)'],x:.34,y:.5,lp:'a'},
 read:{l:['Read','& trace'],x:.48,y:.5,lp:'a'},
 mcp:{l:['MCP','server'],x:.62,y:.5,lp:'a'},
 edit:{l:['Edit'],x:.76,y:.5,lp:'a'},
 done:{l:['Done'],x:.92,y:.5,lp:'a'},
 skill:{l:['Run a','skill'],x:.27,y:.84,lp:'b'},
 rw:{l:['Read +','Write'],x:.84,y:.84,lp:'b'}},
 lines:[
  {pts:['ask',[.06,.84],'skill',[.48,.84],'read'],kind:'branch'},
  {pts:['edit',[.76,.84],'rw',[.92,.84],'done'],kind:'branch'},
  {pts:['ask','glob','grep','read','mcp','edit','done'],kind:'main'}]},
cases:[
{n:'Where is the retry logic?',steps:[
 {s:'ask',t:'A question about an unfamiliar codebase',b:'A developer new to the payments service asks where retries happen and how many attempts there are.',c:'> Where is the retry logic for card charges, and\n  how many attempts does it make?',d:[['D1','Incremental exploration']],im:['tools',['q'],'The trace below is the sequence of built-in tool calls Claude makes.']},
 {s:'glob',t:'Glob finds files by name',b:'Glob matches path patterns. It is the right tool for "which files are called something like retry".',c:'Glob pattern="**/*retry*"\n  -> src/payments/retry.ts\n  -> src/http/retry_policy.ts',d:[['D2','Built-in tool choice']],x:'Using Grep to find file names, or a long find pipeline in Bash.',im:['tools',['glob'],'<b>Glob</b> for names and paths.']},
 {s:'grep',t:'Grep finds code by content',b:'Grep searches file contents. Listing only matching files keeps the result small.',c:'Grep pattern="withRetry\\(" path="src"\n     output_mode="files_with_matches"\n  -> 6 files',d:[['D2','Built-in tool choice']],im:['tools',['grep'],'<b>Grep</b> for content, with a compact output mode.']},
 {s:'read',t:'Read the entry point, then follow imports',b:'Claude reads the charge handler, then only the files it imports. Understanding builds step by step.',c:'Read src/payments/charge.ts\nRead src/http/retry_policy.ts   (imported by charge.ts)',d:[['D2','Built-in tool choice'],['D5','Reading only what you need']],x:'Reading every file in the folder up front, which floods the context.',im:['tools',['read'],'Read the entry point, then <b>follow the imports</b>.']},
 {s:'done',t:'Answer with file and line',b:'The answer points to exact places, so the developer can check it.',c:'Retries: src/http/retry_policy.ts:14\nmaxAttempts: 3 for charges (src/payments/retry.ts:8)',d:[['D1','Grounded answers']],im:['tools',['read'],'Every claim in the answer comes from a file Claude actually read.']}]},
{n:'Fix ticket PAY-142',steps:[
 {s:'ask',t:'Fix the bug in ticket PAY-142',b:'The team\'s tickets MCP server is configured in the repo, so Claude can read the ticket itself.',c:'> Fix PAY-142.',d:[['D2','MCP configuration']],im:['mcpjson',['mcpcfg'],'<b>.mcp.json</b> is committed, so everyone on the team gets the same server.']},
 {s:'mcp',t:'The tool description decides the tool choice',b:'get_ticket\'s description says what it returns, which ID formats it accepts, and when to use search_tickets instead. Claude picks it straight away.',c:'mcp__tickets__get_ticket ticket_id="PAY-142"\n  -> "Retries ignore maxAttempts for 3DS charges"',d:[['D2','MCP tool descriptions']],x:'A one-line description such as "Gets tickets". Claude may fall back to grepping exported files.',im:['server',['desc'],'Docstrings become the <b>tool descriptions</b> Claude chooses from.']},
 {s:'grep',t:'Find the code the ticket names',b:'Grep finds where maxAttempts is set for 3DS charges.',c:'Grep pattern="maxAttempts" path="src/payments"\n  -> retry.ts: 4 matches',d:[['D2','Built-in tool choice']],im:['tools',['grep'],'Same Grep pattern as before.']},
 {s:'edit',blk:'Edit failed',t:'Edit needs a unique match',b:'Edit replaces one exact string. "maxAttempts: 3" appears four times in the file, so the edit is refused.',c:'Edit file="src/payments/retry.ts"\n     old_string="maxAttempts: 3"\n  -> error: old_string matches 4 places',d:[['D2','Edit tool']],x:'Retrying the same Edit, or switching to sed in Bash.',im:['tools',['edit'],'Edit fails when <b>old_string</b> is not unique.']},
 {s:'rw',t:'Make the match unique, or Read and Write',b:'Claude adds surrounding lines so the string is unique. Where that is not possible, it reads the file and writes the corrected whole file.',c:'Edit old_string="const threeDsPolicy = {\\n  maxAttempts: 3"\n  -> ok\n(fallback: Read the file, then Write it in full)',d:[['D2','Edit tool fallback']],im:['tools',['rw'],'More context first; <b>Read + Write</b> as the fallback.']},
 {s:'done',t:'Fixed, with the ticket linked',b:'The commit message names the ticket.',c:'git commit -am "PAY-142: respect maxAttempts for 3DS"',d:[['D1','Task completion']],im:['tools',['rw'],'Done.']}]},
{n:'Weekly release notes',steps:[
 {s:'ask',t:'/release-notes v2.3.0',b:'Release notes are a routine, multi-step job. The team wrapped it in a skill.',c:'> /release-notes v2.3.0',d:[['D3','Skills']],im:['skill',['skill'],'A skill is a reusable prompt with its own settings; <b>$ARGUMENTS</b> receives "v2.3.0".']},
 {s:'skill',t:'The skill runs in a fork',b:'It reads dozens of commits and tickets. Running in a forked subagent keeps all that out of the main session; only the notes come back.',c:'forked general-purpose agent\nallowed: git log, Read, search_tickets\nreturns: 32 lines of notes',d:[['D3','Skills'],['D5','Context isolation']],x:'Running a long log-crawling workflow in the main session and filling it with noise.',im:['skill',['fork'],'<b>context: fork</b> plus a narrow <b>allowed-tools</b> list.']},
 {s:'read',t:'Resources give Claude the map up front',b:'The tickets server exposes the component catalog as an MCP resource, so Claude can group changes without dozens of exploratory searches.',c:'resource tickets://components\n  payments (owner: @ana), web (owner: @li), ...',d:[['D2','MCP resources']],x:'Letting Claude discover the catalog through many exploratory tool calls.',im:['server',['res'],'An <b>MCP resource</b> is read-only context the client can load directly.']},
 {s:'mcp',t:'Shared config, private secrets',b:'The server is set up at project scope so the team shares it. The token comes from each developer\'s environment, never from the file in git.',c:'.mcp.json: "TICKETS_TOKEN": "${TICKETS_TOKEN}"\nshell:     export TICKETS_TOKEN=... (password manager)',d:[['D2','MCP scopes and secrets']],x:'Pasting the API token into .mcp.json, or each developer adding the server by hand at user scope.',im:['cli',['mcpcfg','secret','userscope'],'Project scope for team servers, user scope for personal ones, <b>${ENV}</b> for secrets.']},
 {s:'done',t:'Notes delivered, main session clean',b:'Only the finished notes enter the main conversation.',c:'## v2.3.0\n### Payments\n- PAY-142 Retries respect maxAttempts for 3DS',d:[['D5','Context isolation']],im:['skill',['fork'],'The forked skill returned its summary and nothing else.']}]}],
files:{
tools:{n:'tool_trace.txt',lang:'sh',src:`# Exam D1, D2, D5. A trace of built-in tools, not a script to run.
# Find files by name with Glob. Grep searches file contents. Bash find is the trap.
# Learn a large repo by grepping for the entry point, then Read, then follow
# imports. Reading everything up front fills the context (D5) and still misses
# the path that matters.
# Edit fails when old_string matches more than once. Add the surrounding lines.
# If no unique string exists, Read the file and Write it back. Do not retry the
# same Edit, and do not shell out to sed.
# How Claude uses built-in tools (a trace, not a script)
# A. "Where is the retry logic for card charges?"  ⟦q⟧
Glob   pattern="**/*retry*"  ⟦glob⟧
       -> src/payments/retry.ts, src/http/retry_policy.ts  ⟦glob⟧
Grep   pattern="withRetry\\(" path="src" output_mode="files_with_matches"  ⟦grep⟧
       -> 6 files  ⟦grep⟧
Read   src/payments/charge.ts         # the entry point  ⟦read⟧
Read   src/http/retry_policy.ts       # follow the import, not every file  ⟦read⟧

# B. Fix PAY-142
mcp__tickets__get_ticket  ticket_id="PAY-142"  ⟦mcp⟧
Edit   file="src/payments/retry.ts" old_string="maxAttempts: 3"  ⟦edit⟧
       -> error: old_string matches 4 places  ⟦edit⟧
Edit   old_string="const threeDsPolicy = {\\n  maxAttempts: 3"   # add context  ⟦rw⟧
       -> ok  ⟦rw⟧
# If no unique string exists: Read the file, then Write the corrected file  ⟦rw⟧`},
server:{n:'tools/tickets_server.py',lang:'py',src:`"""Tickets MCP server. Exam domain D2.

Claude chooses a tool by reading its description. If it never calls
get_ticket, rewrite that description: what it returns, an example id, and
when to use search_tickets instead. "Please use the tickets tool" in the
prompt is the trap.

A missing ticket is a structured error (not_found, not retryable). An empty
success looks like a ticket with no fields.

components() is a resource: the catalog the model would otherwise learn with
many tool calls. Things to look up are resources. Things to do are tools.
A bigger context window does not replace the resource.
"""
import json
from mcp.server.mcpserver import MCPServer          # mcp >= 2 (was FastMCP in 1.x)
from mcp.server.mcpserver.exceptions import ToolError
from tickets_api import api  # your ticket system client (stubbed)

mcp = MCPServer("tickets")

@mcp.tool()  ⟦desc⟧
def get_ticket(ticket_id: str) -> dict:  ⟦desc⟧
    """Fetch one ticket by ID (for example PAY-142): title, status,  ⟦desc⟧
    reporter and linked commits. Use for any PAY-, WEB- or OPS- ID.  ⟦desc⟧
    For free-text search across tickets, use search_tickets."""  ⟦desc⟧
    t = api.get(ticket_id)
    if t is None:  ⟦err⟧
        raise ToolError(json.dumps({"errorCategory": "not_found",  ⟦err⟧
            "isRetryable": False, "message": f"No ticket {ticket_id}"}))  ⟦err⟧
    return t.summary()  # 8 fields, not the 60-field raw record

@mcp.tool()  ⟦desc⟧
def search_tickets(query: str, status: str = "open") -> list[dict]:  ⟦desc⟧
    """Full-text search over ticket titles and bodies. Returns up to 10  ⟦desc⟧
    matches with ID and title only. Use get_ticket for details."""  ⟦desc⟧
    return api.search(query, status=status, limit=10)

@mcp.resource("tickets://components")  ⟦res⟧
def components() -> str:  ⟦res⟧
    """Catalog of components and their owners, so Claude can group  ⟦res⟧
    tickets without exploratory searches."""  ⟦res⟧
    return api.components_markdown()  ⟦res⟧

if __name__ == "__main__":
    mcp.run()`},
mcpjson:{n:'.mcp.json',lang:'json',src:`{
  "_exam": "D2. Commit this file so the whole team gets the tickets server. User scope is one developer. The token is \${TICKETS_TOKEN}, never the secret itself.",
  "mcpServers": {
    "tickets": {  ⟦mcpcfg⟧
      "command": "python",  ⟦mcpcfg⟧
      "args": ["tools/tickets_server.py"],  ⟦mcpcfg⟧
      "env": { "TICKETS_TOKEN": "\${TICKETS_TOKEN}" }  ⟦secret⟧
    }
  }
}`},
cli:{n:'setup.sh',lang:'sh',src:`# Exam D2. --scope project writes .mcp.json and belongs in git.
# --scope user stays on one machine. The token is exported into the
# environment; the config file only names the variable.
# Project scope: written to .mcp.json and shared with the team via git  ⟦mcpcfg⟧
claude mcp add --scope project tickets -- python tools/tickets_server.py  ⟦mcpcfg⟧

# User scope: personal servers, on your machine only  ⟦userscope⟧
claude mcp add --scope user my-notes -- python ~/bin/notes_server.py  ⟦userscope⟧

# Secrets stay in the environment; .mcp.json only references them  ⟦secret⟧
export TICKETS_TOKEN="$(op read op://dev/tickets/token)"  ⟦secret⟧`},
skill:{n:'.claude/skills/release-notes/SKILL.md',lang:'md',src:`---  ⟦skill⟧
name: release-notes  ⟦skill⟧
description: Draft release notes from merged PRs and tickets since a  ⟦skill⟧
  git tag. Use when asked for release notes or a changelog.  ⟦skill⟧
argument-hint: [since-tag]  ⟦skill⟧
context: fork  ⟦fork⟧
agent: general-purpose  ⟦fork⟧
allowed-tools: Bash(git log *) Read mcp__tickets__search_tickets  ⟦fork⟧
---  ⟦skill⟧
<!-- Exam D3 and D5. A weekly multi-step job is a skill, not the same long
     prompt pasted again. context: fork above keeps the git log and ticket
     lookups out of the main session and returns only the notes. -->
Draft release notes for changes since $ARGUMENTS.  ⟦skill⟧
1. Run \`git log $ARGUMENTS..HEAD --merges --oneline\`.
2. Look up each ticket ID in the log with search_tickets.
3. Group changes by component (see the tickets://components resource).
Return only the notes, at most 40 lines.  ⟦fork⟧`}},
traps:[
 ['Find files by name','Grep, or find in Bash','Glob','D2',[0,1]],
 ['Understand a large codebase','Read everything up front','Grep for entry points, Read and follow imports','D2',[0,3]],
 ['Edit fails: text not unique','Retry the same Edit, or use sed','Add surrounding context; else Read + Write','D2',[1,4]],
 ['Claude ignores your MCP tool','Tell it in the prompt to use the tool','Rewrite the tool description: what, inputs, when to use instead of others','D2',[1,1]],
 ['The whole team needs the same MCP server','Each developer adds it at user scope','Project .mcp.json in git, secrets via ${ENV}','D2',[2,3]],
 ['A routine multi-step workflow','Paste the same long prompt each time','A skill; forked when the work is verbose','D3',[2,1]],
 ['Claude makes many calls to learn the catalog','A bigger context window','Expose the catalog as an MCP resource','D2',[2,2]]],
quiz:[
 {q:'You need every file whose name ends in .config.ts. Which built-in tool fits best?',o:['Grep with a regex on file contents','Glob with pattern "**/*.config.ts"','Bash running find and xargs','Read on each folder'],a:1,w:'Glob matches file paths by pattern. Grep searches inside files.',lang:'sh',bad:'Bash  find . -name "*.config.ts" | xargs ls -la',good:'Glob  pattern="**/*.config.ts"',go:[0,1]},
 {q:'Your MCP server has get_ticket, but Claude keeps grepping exported ticket CSVs instead. What should you fix first?',o:['Add "always use get_ticket" to CLAUDE.md','The tool description: what it returns, which IDs it accepts, when to use it instead of alternatives','Remove the CSV files','Rename the tool to use_this_for_tickets'],a:1,w:'Claude chooses tools from their descriptions. A vague description loses to built-in tools.',lang:'py',bad:'@mcp.tool()\ndef get_ticket(ticket_id: str) -> dict:\n    """Gets tickets."""',good:'@mcp.tool()\ndef get_ticket(ticket_id: str) -> dict:\n    """Fetch one ticket by ID (for example PAY-142): title, status,\n    reporter and linked commits. Use for any PAY-, WEB- or OPS- ID.\n    For free-text search across tickets, use search_tickets."""',go:[1,1]},
 {q:'The whole team should use the tickets MCP server, which needs an API token. How should it be configured?',o:['Each developer adds it at user scope','A project-scope .mcp.json in git that reads the token from an environment variable','A .mcp.json in git with the shared token in it','A wiki page with setup steps'],a:1,w:'Project scope shares the configuration through version control; environment variable expansion keeps secrets out of the repository.',lang:'json',bad:'"env": { "TICKETS_TOKEN": "tk_live_8f2a..." }',good:'"env": { "TICKETS_TOKEN": "${TICKETS_TOKEN}" }',go:[2,3]},
 {q:'Claude\'s Edit call fails because old_string appears several times in the file. What should happen next?',o:['Retry the identical Edit','Include more surrounding lines to make old_string unique, or Read the file and Write it in full','Switch to sed through Bash','Give up and ask the user'],a:1,w:'Edit needs a unique match. Add context first; Read + Write is the reliable fallback.',lang:'sh',bad:'Edit old_string="maxAttempts: 3"   # again\n  -> error: old_string matches 4 places',good:'Edit old_string="const threeDsPolicy = {\\n  maxAttempts: 3"\n  -> ok\n# fallback: Read the file, then Write the corrected file',go:[1,4]},
 {q:'Every Friday someone writes release notes from git history and tickets, which takes many tool calls. What is the best setup?',o:['A long prompt saved in a notes app','A skill with context: fork that returns only the notes','A bigger context window','A CLAUDE.md section describing the steps'],a:1,w:'Skills package repeatable workflows; forking keeps their verbose work out of the main session.',lang:'md',bad:'(paste the same 20-line prompt into the session every Friday)',good:'---\nname: release-notes\ncontext: fork\nallowed-tools: Bash(git log *) Read mcp__tickets__search_tickets\n---\nDraft release notes for changes since $ARGUMENTS.',go:[2,1]},
 {q:'Claude needs to understand how a large, unfamiliar service handles payments. Which approach is best?',o:['Read every file in src/payments first','Grep for the entry points, read them, then follow imports as needed','Ask the developer to paste the important files','Use Glob to list all files and read them in order'],a:1,w:'Incremental exploration keeps context focused and builds understanding from the code that matters.',lang:'sh',bad:'Read src/payments/*   # 48 files into context',good:'Grep pattern="export async function charge" path="src"\nRead src/payments/charge.ts\nRead src/http/retry_policy.ts   # imported by charge.ts',go:[0,3]}]
});
