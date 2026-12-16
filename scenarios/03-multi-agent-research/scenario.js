// Scenario 3 data for the CCA Scenario Lab. Code in `files` is tagged with ⟦tags⟧ that steps highlight.
(window.SCN=window.SCN||[]).push({
n:3,shuffle:true,slug:'03-multi-agent-research',title:'Multi-agent research system',short:'Multi-agent',
sub:'A coordinator agent splits a research question, sends subagents out in parallel and merges what they find. Follow a clean run, a failed search and a decomposition that misses half the topic.',
dom:['D1','D2','D5'],
map:{st:{
 q:{l:['Research','question'],x:.06,y:.5,lp:'a'},
 coord:{l:['Coordinator'],x:.2,y:.5,lp:'a'},
 web:{l:['Web search','subagent'],x:.43,y:.16,lp:'a'},
 docs:{l:['Document','subagent'],x:.43,y:.5,lp:'a'},
 data:{l:['Data','subagent'],x:.43,y:.84,lp:'b'},
 merge:{l:['Merge','& check'],x:.66,y:.5,lp:'a'},
 synth:{l:['Synthesize'],x:.8,y:.5,lp:'a'},
 report:{l:['Report'],x:.93,y:.5,lp:'a'}},
 lines:[
  {pts:['coord',[.3,.5],[.3,.16],'web',[.56,.16],[.56,.5],'merge'],kind:'branch'},
  {pts:['coord',[.3,.5],[.3,.84],'data',[.56,.84],[.56,.5],'merge'],kind:'branch'},
  {pts:['q','coord','docs','merge','synth','report'],kind:'main'}]},
cases:[
{n:'Market report',steps:[
 {s:'q',t:'A broad question arrives',b:'The question spans market size, policy and installer capacity. No single search answers it, so a coordinator splits it up.',c:'User: "How large is the EU heat-pump market for\n       2024-2026, and what limits its growth?"',d:[['D1','Task decomposition']],im:['coord',['decomp'],'The coordinator\'s prompt starts with decomposition, before any delegation.']},
 {s:'coord',t:'Decompose, then check coverage',b:'The coordinator lists the sub-areas and checks the list against the whole question before delegating: market size, policy, supply chain, installers.',c:'sub-areas: market size | subsidies & policy |\n           supply chain | installer capacity\ncoverage check: every part of the question covered',d:[['D1','Task decomposition']],x:'Delegating the first list of sub-areas that comes to mind, with no coverage check.',im:['coord',['decomp','cover'],'Step 1 of the coordinator prompt: list sub-areas and <b>check them against the full scope</b>.']},
 {s:'web',t:'Spawn subagents in parallel',b:'The coordinator issues several Agent calls in one response. Independent sub-areas run at the same time instead of one after another.',c:'assistant -> Agent(web_search,  "market size ...")\n          -> Agent(doc_analyst, "policy ...")\n          -> Agent(data_analyst, "installer ...")\n(one response, three calls, run concurrently)',d:[['D1','Parallel subagents']],x:'Calling subagents one at a time when the sub-areas do not depend on each other.',im:['coord',['parallel'],'Step 2: <b>several Agent calls in one response</b> for independent work.']},
 {s:'docs',t:'Pass the context explicitly',b:'Subagents start with a fresh context. Each delegation prompt carries the question, the sub-area, what is already known, the time window and the output format.',c:'Task for doc_analyst\nQuestion: EU heat-pump market 2024-2026\nYour sub-area: subsidy and policy changes\nAlready known: 2023 totals (do not repeat)\nWindow: sources from 2024 on',d:[['D1','Explicit context passing'],['D5','Context in subagents']],x:'Assuming subagents can see the coordinator\'s conversation and the user\'s earlier constraints.',im:['handoff',['ctx'],'Everything the subagent needs is <b>in its prompt</b>; it does not see the coordinator\'s history.']},
 {s:'data',t:'Each subagent gets only the tools it needs',b:'The search agent has web tools, the document analyst reads local files, and the data analyst works on the data folder. Narrow toolsets mean better tool choice and less risk.',c:'web_search:   WebSearch, WebFetch\ndoc_analyst:  Read, Grep, Glob   (no web)\ndata_analyst: Read, Grep         (no web)',d:[['D2','Tool scoping per agent']],x:'Giving every subagent every tool "to be safe". More tools, worse selection, wider blast radius.',im:['coord',['scope'],'Each <b>AgentDefinition</b> lists its own <b>tools</b>.']},
 {s:'merge',t:'Findings come back structured, with sources',b:'Every subagent returns claims with a source URL, publication date and quote. The coordinator can check coverage and keep provenance.',c:'{"findings": [{"claim": "3.1M units installed in 2025",\n  "source_url": "https://...", "published": "2026-02-10",\n  "quote": "..."}], "status": "complete"}',d:[['D4','Structured subagent output'],['D5','Provenance']],im:['prompts',['struct'],'The subagent prompt fixes a JSON shape with <b>claim, source_url, published, quote</b>.']},
 {s:'synth',t:'Keep conflicting figures, with attribution',b:'Two sources disagree on 2025 installations. The report gives both, with source and date, and says why they differ.',c:'2025 installs: 3.1M (EHPA, Feb 2026)\n           vs 2.7M (IEA, Nov 2025)\nreason: EHPA counts hybrid units',d:[['D5','Provenance and conflicts']],x:'Averaging the two figures, or quietly picking one.',im:['report',['conflict'],'Both figures stay, each with its source and date.']},
 {s:'report',t:'One report, every claim traceable',b:'The final report keeps the source on every claim, so a reader can check any number.',c:'## Market size\n- 3.1M (EHPA, 2026-02-10) vs 2.7M (IEA, 2025-11-30)\n## Policy\n- ...',d:[['D5','Provenance']],im:['coord',['synth'],'Step 5 of the coordinator prompt: <b>keep every claim tied to its source</b>.']}]},
{n:'Search times out',steps:[
 {s:'q',t:'Same question, a flaky search API',b:'This time the web search service is slow.',c:'User: "How large is the EU heat-pump market ...?"',d:[['D1','Task decomposition']],im:['coord',['decomp'],'Same coordinator, same decomposition.']},
 {s:'coord',t:'Three subagents in parallel',b:'The coordinator delegates as before.',c:'Agent(web_search) | Agent(doc_analyst) | Agent(data_analyst)',d:[['D1','Parallel subagents']],im:['coord',['parallel'],'Parallel delegation again.']},
 {s:'web',blk:'Timed out',t:'The search fails, and says so',b:'The search subagent reports status "failed" with the error type and the queries it tried. It does not return an empty list that looks like "no data".',c:'{"findings": [], "status": "failed",\n "attempted": ["EU heat pump sales 2025"],\n "error": {"type": "timeout",\n           "detail": "search API timed out twice"}}',d:[['D5','Error propagation']],x:'Returning an empty findings list as success, or aborting the whole research run.',im:['prompts',['err'],'The output format has <b>status</b>, <b>attempted</b> and <b>error</b>, so a failure can\'t pass as "nothing found".']},
 {s:'merge',t:'Record the gap, keep the partial results',b:'The other two subagents succeeded. The coordinator keeps their findings and records the missing sub-area as a coverage gap.',c:'coverage: policy OK, installers OK,\n          market size MISSING (search timeout)',d:[['D5','Partial results'],['D1','Coordinator decisions']],im:['coord',['gap'],'Step 4: a failure becomes a <b>coverage gap</b>, not a crash.']},
 {s:'coord',t:'Retry once, with a narrower query',b:'The coordinator re-delegates just the missing sub-area with a tighter query and still passes the full context.',c:'Agent(web_search, "EHPA 2025 market report,\n  heat pump unit sales by country")',d:[['D1','Re-delegation']],im:['handoff',['ctx'],'The retry is a new delegation, so it carries the full context again.']},
 {s:'web',t:'Partial results come back',b:'The second attempt finds totals but not the country split. The status says "partial".',c:'{"status": "partial", "findings": [3 items],\n "error": {"type": "no_results",\n  "detail": "no country-level revenue found"}}',d:[['D5','Error propagation']],im:['prompts',['err','struct'],'"partial" is a valid, honest outcome.']},
 {s:'report',t:'The report says what is missing',b:'The final report has a coverage-gaps section, so nobody reads the silence as "no data exists".',c:'## Coverage gaps\n- Revenue by country: search timed out twice;\n  only EU totals found.',d:[['D5','Coverage gaps']],im:['report',['gapr'],'Gaps are reported explicitly.']}]},
{n:'Narrow decomposition',steps:[
 {s:'q',t:'"How is AI changing the creative industries?"',b:'A broad question: visual arts, music, writing, film, games.',c:'User: "How is AI changing the creative industries?"',d:[['D1','Task decomposition']],im:['coord',['decomp'],'The decomposition step decides what gets researched at all.']},
 {s:'coord',t:'The coordinator splits it too narrowly',b:'It picks digital art, illustration and photography, which are all visual arts.',c:'sub-areas: digital art | illustration | photography',d:[['D1','Task decomposition']],im:['coord',['decomp'],'No coverage check yet.']},
 {s:'docs',t:'The subagents do their part well',b:'Each subagent returns good, sourced findings for its sub-area. Nothing is wrong at this level.',c:'3 subagents: status "complete", 24 sourced findings',d:[['D1','Subagent quality']],im:['prompts',['struct'],'Their output follows the format exactly.']},
 {s:'merge',blk:'Coverage check failed',t:'The report misses music, writing and film',b:'The root cause is the coordinator\'s decomposition, not the subagents or their tools.',c:'expected areas: visual arts, music, writing, film, games\ncovered:        visual arts only',d:[['D1','Root-cause analysis']],x:'Blaming the subagents and tuning their prompts or tools.',im:['coord',['cover'],'The fix belongs in the coordinator: <b>check the sub-areas against the full scope</b>.']},
 {s:'coord',t:'Fix the decomposition step',b:'With a coverage check against the question\'s scope, the coordinator adds music, writing, film and games, and delegates those too.',c:'sub-areas: visual arts | music | writing |\n           film & TV | games',d:[['D1','Task decomposition']],im:['coord',['decomp','cover'],'Decompose, then check coverage, then delegate.']},
 {s:'report',t:'Full coverage',b:'The report now covers the whole question.',c:'## Visual arts ...\n## Music ...\n## Writing ...\n## Film & TV ...\n## Games ...',d:[['D5','Coverage']],im:['report',['conflict','gapr'],'Same report format, now complete.']}]}],
files:{
coord:{n:'coordinator.py',lang:'py',src:`"""Research coordinator. Exam domains D1, D2, D5.

Subagents do not share this conversation. Each delegation prompt carries
the question, the sub-area, what is already known, and the time window (D1).

Independent sub-areas go out together: several Agent calls in one response.
One-at-a-time is the trap when the sub-areas do not depend on each other (D1).

Each subagent gets only the tools its role needs (D2). The web agent does
not read the corpus. The document agent does not search the web.

A report that misses a whole area is a bad split here, caught by the
coverage check. Tuning the subagent prompts cannot add a sub-area this
coordinator never assigned (D1).

A failed search stays in the report as a gap, with what was found. An empty
result or an aborted run hides the hole (D5). Conflicting figures are both
kept, each with source and date. Do not average them (D5).
"""
from claude_agent_sdk import AgentDefinition, ClaudeAgentOptions, ClaudeSDKClient
from prompts import SEARCH_PROMPT, ANALYST_PROMPT, DATA_PROMPT

COORDINATOR_PROMPT = """You lead a research team. For each question:  ⟦decomp⟧
1. List the sub-areas the question covers. Check the list against  ⟦decomp,cover⟧
   the full scope of the question before you delegate anything.  ⟦cover⟧
2. Delegate independent sub-areas in parallel: make several Agent  ⟦parallel⟧
   calls in one response.  ⟦parallel⟧
3. Give each subagent all the context it needs in its prompt:  ⟦parallel⟧
   question, sub-area, what is known, time window. It cannot see  ⟦parallel⟧
   this conversation.  ⟦parallel⟧
4. When a subagent reports status "failed" or "partial", keep what it  ⟦gap⟧
   found, record the gap, and retry once with a narrower query.  ⟦gap⟧
5. Keep every claim tied to its source. When sources disagree,  ⟦synth⟧
   report both figures with source and date; never average them."""  ⟦synth⟧

agents = {
    "web_search": AgentDefinition(  ⟦scope⟧
        description="Finds recent public sources on ONE sub-area. "  ⟦scope⟧
                    "Returns findings with URL, date and quote.",  ⟦scope⟧
        prompt=SEARCH_PROMPT,  ⟦scope⟧
        tools=["WebSearch", "WebFetch"],  # search only  ⟦scope⟧
    ),
    "doc_analyst": AgentDefinition(  ⟦scope⟧
        description="Reads reports in ./corpus and extracts claims "  ⟦scope⟧
                    "with page references.",  ⟦scope⟧
        prompt=ANALYST_PROMPT,  ⟦scope⟧
        tools=["Read", "Grep", "Glob"],  # no web access  ⟦scope⟧
    ),
    "data_analyst": AgentDefinition(  ⟦scope⟧
        description="Pulls figures from the CSV files in ./data.",  ⟦scope⟧
        prompt=DATA_PROMPT,  ⟦scope⟧
        tools=["Read", "Grep"],  ⟦scope⟧
    ),
}

options = ClaudeAgentOptions(
    system_prompt=COORDINATOR_PROMPT,
    agents=agents,
    # Agent is the tool that starts a subagent (named Task in older SDKs)
    allowed_tools=["Agent", "WebSearch", "WebFetch", "Read", "Grep", "Glob"],
)

async def research(question):
    async with ClaudeSDKClient(options=options) as client:
        await client.query(question)
        async for msg in client.receive_response():
            print(msg)`},
prompts:{n:'prompts.py',lang:'py',src:`"""Subagent instructions. Exam domains D4 and D5.

Every subagent returns the same shape: claims with a source and a date,
plus status. "complete" means the sub-area was covered. "partial" or
"failed" must name what was tried and why it stopped.

An empty findings list with no error looks like "the topic has no results".
That is the trap. The coordinator can only record a gap if the subagent
says the search failed (D5).

source_url is provenance. The report later shows both figures when two
sources disagree, instead of picking one or averaging them (D5).
"""
SEARCH_PROMPT = """You research ONE sub-area, described in your task.
Return JSON only, in this shape:  ⟦struct⟧
{"findings": [{"claim": "...", "source_url": "...",  ⟦struct⟧
               "published": "YYYY-MM-DD", "quote": "..."}],  ⟦struct⟧
 "status": "complete" | "partial" | "failed",  ⟦err⟧
 "attempted": ["queries you ran"],  ⟦err⟧
 "error": {"type": "timeout" | "no_results" | "access_denied",  ⟦err⟧
           "detail": "..."} or null}  ⟦err⟧
If a search fails, say so in status and error. Never return an  ⟦err⟧
empty findings list as if the topic had no results."""  ⟦err⟧

ANALYST_PROMPT = """You read the documents in ./corpus for ONE sub-area.
Return the same JSON shape, with "source_url" set to the file name
and page, for example "corpus/ehpa-2026.pdf#p12"."""  ⟦struct⟧

DATA_PROMPT = """You pull figures from ./data for ONE sub-area.
Return the same JSON shape. Put the file and column you used in
"source_url", and the exact numbers in "quote"."""`},
handoff:{n:'delegation_example.md',lang:'md',src:`<!-- Exam D1 and D5. This block is the whole context the subagent gets.
     It cannot see the coordinator's earlier turns. Omit the question, the
     sub-area, what is already known, or the time window and the answer drifts. -->

# What the coordinator sends one subagent
Task for doc_analyst  ⟦ctx⟧
Question: How large is the EU heat-pump market for 2024-2026,  ⟦ctx⟧
and what limits its growth?  ⟦ctx⟧
Your sub-area: subsidy and policy changes by country.  ⟦ctx⟧
Already known (do not repeat): 2023 totals from the EHPA report.  ⟦ctx⟧
Time window: sources published from 2024 on.  ⟦ctx⟧
Return: the JSON format in your instructions.  ⟦ctx⟧`},
report:{n:'report_example.md',lang:'md',src:`<!-- Exam D5. Two sources, two figures, each with a date. Averaging 3.1M
     and 2.7M would hide that they count different things. A search that
     timed out is written as a coverage gap, not as zero revenue. -->

# EU heat-pump market 2024-2026 (sample output)

## Market size
- 2025 installations: 3.1M (EHPA, 2026-02-10)  ⟦conflict⟧
  vs 2.7M (IEA, 2025-11-30). EHPA counts hybrid units; IEA does not.  ⟦conflict⟧

## Policy
- Germany cut its subsidy rate from 40% to 30% in 2025 (BAFA, 2025-01-02)

## Coverage gaps  ⟦gapr⟧
- Revenue by country: web search timed out twice; only EU totals found.  ⟦gapr⟧`}},
traps:[
 ['Subagent answers miss earlier constraints','Assume subagents share the coordinator\'s history','Put the full context in each delegation prompt','D1',[0,3]],
 ['Independent sub-areas','Delegate one at a time','Several Agent calls in one response','D1',[0,2]],
 ['Report misses whole areas','Tune the subagents\' prompts','Fix the coordinator\'s decomposition with a coverage check','D1',[2,3]],
 ['A subagent\'s search fails','Return empty results, or abort the run','Structured error with attempts and partial results; record the gap','D5',[1,2]],
 ['Sources give different figures','Average them or pick one','Report both, each with source and date','D5',[0,6]],
 ['Tools for subagents','Give every subagent every tool','Each subagent gets only what its role needs','D2',[0,4]]],
quiz:[
 {q:'A subagent writes a summary that ignores the time window the user gave the coordinator earlier. What is the most likely cause?',o:['The subagent\'s model is too small','Subagents do not inherit the coordinator\'s conversation, and the delegation prompt left the window out','The coordinator\'s context window overflowed','The subagent needs more tools'],a:1,w:'Subagents start fresh. Anything they need, including the user\'s constraints, has to be in the prompt the coordinator writes for them.',lang:'md',bad:'Agent(doc_analyst, "Research subsidy changes")',good:'Task for doc_analyst\nQuestion: EU heat-pump market 2024-2026\nYour sub-area: subsidy and policy changes\nAlready known: 2023 totals (do not repeat)\nTime window: sources from 2024 on',go:[0,3]},
 {q:'Three independent sub-areas are researched one after another, and the run takes three times longer than it should. What should change?',o:['Use a faster model for the coordinator','Have the coordinator make several Agent calls in one response','Merge the three subagents into one','Raise the subagents\' turn limit'],a:1,w:'Independent subagent calls issued in a single response run in parallel.',lang:'md',bad:'1. Call web_search. Wait for its result.\n2. Then call doc_analyst. Wait.\n3. Then call data_analyst.',good:'2. Delegate independent sub-areas in parallel: make several Agent\n   calls in one response.',go:[0,2]},
 {q:'A report on "AI in the creative industries" covers only visual arts. Each subagent did its own sub-area well. Where is the root cause?',o:['The search subagent\'s queries','The coordinator\'s decomposition of the question','The document analyst\'s tools','The synthesis step\'s output format'],a:1,w:'If every subagent did its part well, the gap was created before delegation: the coordinator split the question too narrowly.',lang:'md',bad:'# Tweak the search subagent\n"Search harder and include more sources."',good:'1. List the sub-areas the question covers. Check the list against\n   the full scope of the question before you delegate anything.',go:[2,3]},
 {q:'The web search subagent times out. What should it return to the coordinator?',o:['An empty findings list with status "complete"','A structured result with status "failed", the error type, the queries it tried and any partial findings','Nothing; it should raise an exception and stop the run','A guess based on its training data'],a:1,w:'A structured failure lets the coordinator keep other results, retry narrowly, and report the gap honestly.',lang:'py',bad:'return {"findings": [], "status": "complete"}  # looks like "no data"',good:'{"findings": [], "status": "failed",\n "attempted": ["EU heat pump sales 2025"],\n "error": {"type": "timeout", "detail": "search API timed out twice"}}',go:[1,2]},
 {q:'Two credible sources give different 2025 sales figures. How should the final report handle them?',o:['Report the average','Report the more recent figure only','Report both figures with their sources and dates, and explain the difference if known','Leave the figure out'],a:2,w:'Synthesis must preserve provenance. Conflicts are information for the reader, not noise to hide.',lang:'md',bad:'- 2025 installations: about 2.9M',good:'- 2025 installations: 3.1M (EHPA, 2026-02-10)\n  vs 2.7M (IEA, 2025-11-30). EHPA counts hybrid units.',go:[0,6]},
 {q:'The document analyst sometimes browses the web and cites unreliable pages instead of the provided corpus. What is the best fix?',o:['Tell it in its prompt not to browse','Limit its tools to Read, Grep and Glob','Add a reviewer subagent that removes web citations','Lower its temperature'],a:1,w:'Tool scoping removes the option entirely. A narrower toolset also improves tool choice.',lang:'py',bad:'"doc_analyst": AgentDefinition(..., tools=ALL_TOOLS)',good:'"doc_analyst": AgentDefinition(\n    description="Reads reports in ./corpus ...",\n    prompt=ANALYST_PROMPT,\n    tools=["Read", "Grep", "Glob"],  # no web access\n)',go:[0,4]}]
});
