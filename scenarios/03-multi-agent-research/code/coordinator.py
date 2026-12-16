"""Research coordinator. Exam domains D1, D2, D5.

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

COORDINATOR_PROMPT = """You lead a research team. For each question:
1. List the sub-areas the question covers. Check the list against
   the full scope of the question before you delegate anything.
2. Delegate independent sub-areas in parallel: make several Agent
   calls in one response.
3. Give each subagent all the context it needs in its prompt:
   question, sub-area, what is known, time window. It cannot see
   this conversation.
4. When a subagent reports status "failed" or "partial", keep what it
   found, record the gap, and retry once with a narrower query.
5. Keep every claim tied to its source. When sources disagree,
   report both figures with source and date; never average them."""

agents = {
    "web_search": AgentDefinition(
        description="Finds recent public sources on ONE sub-area. "
                    "Returns findings with URL, date and quote.",
        prompt=SEARCH_PROMPT,
        tools=["WebSearch", "WebFetch"],  # search only
    ),
    "doc_analyst": AgentDefinition(
        description="Reads reports in ./corpus and extracts claims "
                    "with page references.",
        prompt=ANALYST_PROMPT,
        tools=["Read", "Grep", "Glob"],  # no web access
    ),
    "data_analyst": AgentDefinition(
        description="Pulls figures from the CSV files in ./data.",
        prompt=DATA_PROMPT,
        tools=["Read", "Grep"],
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
            print(msg)
