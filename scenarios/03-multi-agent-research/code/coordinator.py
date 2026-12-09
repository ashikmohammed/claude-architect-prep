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
