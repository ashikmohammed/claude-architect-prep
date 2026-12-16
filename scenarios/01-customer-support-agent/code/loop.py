"""The loop the Agent SDK runs for you. Exam domain D1, task 1.1.

stop_reason "tool_use" means run the tools and continue. Anything else,
including "end_turn", means Claude is done. Do not scan the reply text for
"done". The range(25) cap is only a safety net for a stuck loop.

Each request sends the full messages list. The API stores nothing between
calls. A tool_result sits in the next user message, after the assistant
message that asked for the tool, with the same tool_use id.
"""
import anthropic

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
