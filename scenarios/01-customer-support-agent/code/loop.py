# What the Agent SDK runs for you: the agentic loop on the Messages API
import anthropic
from loop_support import SYSTEM_PROMPT, TOOLS, execute, escalate  # agent_sdk.py's tools and hooks

client = anthropic.Anthropic()

def run(user_msg):
    messages = [{"role": "user", "content": user_msg}]
    for _ in range(25):  # safety net, not the exit
        resp = client.messages.create(
            model="claude-opus-5-5", max_tokens=16000,
            system=SYSTEM_PROMPT, tools=TOOLS, messages=messages)
        if resp.stop_reason != "tool_use":  # "end_turn": Claude is done
            return resp
        messages.append({"role": "assistant", "content": resp.content})
        results = []
        for block in resp.content:
            if block.type == "tool_use":
                out, failed = execute(block.name, block.input)  # hooks run here
                results.append({"type": "tool_result", "tool_use_id": block.id,
                                "content": out, "is_error": failed})
        messages.append({"role": "user", "content": results})  # all results, one message
    return escalate("Loop cap reached without a resolution")
