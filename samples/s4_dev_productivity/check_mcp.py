"""Talk to the tickets MCP server the way Claude Code does: over stdio. No model.

  python check_mcp.py
"""
import asyncio
import json
import os
import sys
import tempfile
from pathlib import Path

from mcp import ClientSession, StdioServerParameters, stdio_client

HERE = Path(__file__).parent


def text(result):
    return "".join(getattr(c, "text", "") for c in result.content)


def error_body(result):
    """The server prefixes tool errors with "Error executing tool ...: "; the JSON follows."""
    t = text(result)
    return json.loads(t[t.index("{"):])


async def main():
    db = Path(tempfile.mkdtemp()) / "tickets.json"  # a scratch copy, so checks don't touch your data
    params = StdioServerParameters(command=sys.executable, args=["tools/tickets_server.py"],
                                   cwd=str(HERE), env={**os.environ, "TICKETS_DB": str(db)})
    async with stdio_client(params) as (read, write):
        async with ClientSession(read, write) as s:
            await s.initialize()

            tools = (await s.list_tools()).tools
            print("tools:")
            for t in tools:
                ro = t.annotations.read_only_hint if t.annotations else None
                print(f"  {t.name:15} readOnly={ro}  {t.description.splitlines()[0]}")
            assert {t.name for t in tools} == {"get_ticket", "search_tickets", "add_comment"}

            r = await s.call_tool("get_ticket", {"ticket_id": "PAY-142"})
            ticket = json.loads(text(r))
            print("\nget_ticket PAY-142 ->", ticket["title"], "|", ticket["status"])
            assert not r.is_error and ticket["component"] == "payments"

            r = await s.call_tool("get_ticket", {"ticket_id": "PAY-999"})
            print("get_ticket PAY-999 -> isError =", r.is_error, "|", text(r))
            assert r.is_error and error_body(r)["errorCategory"] == "not_found"

            r = await s.call_tool("search_tickets", {"query": "refund", "status": ""})
            print("search_tickets 'refund' ->", text(r))
            assert "PAY-142" in text(r) and "PAY-150" in text(r)

            r = await s.call_tool("search_tickets", {"query": "x", "status": "pending"})
            assert r.is_error and error_body(r)["errorCategory"] == "validation"
            print("search_tickets status=pending -> validation error (as designed)")

            r = await s.call_tool("add_comment", {"ticket_id": "WEB-18", "text": "Reproduced."})
            assert json.loads(text(r))["comments"] == 1
            print("add_comment WEB-18 ->", text(r))

            res = await s.read_resource("tickets://components")
            print("\nresource tickets://components:\n" + res.contents[0].text)
            assert "payments: owner sam" in res.contents[0].text

    print("s4 MCP checks: all passed")


if __name__ == "__main__":
    asyncio.run(main())
