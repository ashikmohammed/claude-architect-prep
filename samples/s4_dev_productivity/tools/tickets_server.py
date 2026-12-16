"""MCP server for the ticket system (stdio). Claude Code starts it from .mcp.json.

Design points from the exam guide:
  * each description says what the tool returns and when to use another tool
  * results are trimmed to what Claude needs, not the full raw record
  * errors are structured (errorCategory, isRetryable) and raised as tool errors
  * read-only tools are marked so; the one write tool is marked as not read-only
  * the component catalog is a resource, so Claude can read it without searching
"""
import json
import sys
from pathlib import Path

from mcp.server.mcpserver import MCPServer          # mcp >= 2 (FastMCP in 1.x)
from mcp.server.mcpserver.exceptions import ToolError
from mcp.types import ToolAnnotations

sys.path.insert(0, str(Path(__file__).parent))
from tickets_api import api  # noqa: E402

mcp = MCPServer("tickets")
READ_ONLY = ToolAnnotations(read_only_hint=True, open_world_hint=False)


def fail(category, message, retryable=False):
    raise ToolError(json.dumps({"errorCategory": category, "isRetryable": retryable,
                                "message": message}))


@mcp.tool(annotations=READ_ONLY)
def get_ticket(ticket_id: str) -> dict:
    """Fetch one ticket by ID (for example PAY-142): title, status, component,
    priority, description, linked commits and comments. Use for any PAY-, WEB-,
    SRCH- or OPS- ID. For free-text search across tickets, use search_tickets."""
    t = api.get(ticket_id)
    if t is None:
        fail("not_found", f"No ticket {ticket_id}. Use search_tickets to find the ID.")
    return {k: t[k] for k in ("id", "title", "status", "component", "priority",
                              "body", "commits", "comments")}


@mcp.tool(annotations=READ_ONLY)
def search_tickets(query: str, status: str = "") -> list[dict]:
    """Full-text search over ticket IDs, titles, descriptions and components.
    status: "open", "closed" or "" for both. Returns up to 10 rows of id, title
    and status only; call get_ticket for details."""
    if status not in ("", "open", "closed"):
        fail("validation", f'status must be "open", "closed" or "", not "{status}"')
    return api.search(query, status=status or None, limit=10)


@mcp.tool(annotations=ToolAnnotations(read_only_hint=False, destructive_hint=False,
                                      idempotent_hint=False, open_world_hint=False))
def add_comment(ticket_id: str, text: str) -> dict:
    """Add a comment to a ticket, signed as claude. Use only when the user asks
    you to update a ticket. Returns the new comment count."""
    n = api.comment(ticket_id, "claude", text)
    if n is None:
        fail("not_found", f"No ticket {ticket_id}")
    return {"ticket": ticket_id.upper(), "comments": n}


@mcp.resource("tickets://components", mime_type="text/markdown")
def components() -> str:
    """Catalog of components and their owners, for grouping tickets without
    exploratory searches."""
    return api.components_markdown()


if __name__ == "__main__":
    mcp.run()
