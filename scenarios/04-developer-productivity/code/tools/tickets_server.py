"""Tickets MCP server. Exam domain D2.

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

@mcp.tool()
def get_ticket(ticket_id: str) -> dict:
    """Fetch one ticket by ID (for example PAY-142): title, status,
    reporter and linked commits. Use for any PAY-, WEB- or OPS- ID.
    For free-text search across tickets, use search_tickets."""
    t = api.get(ticket_id)
    if t is None:
        raise ToolError(json.dumps({"errorCategory": "not_found",
            "isRetryable": False, "message": f"No ticket {ticket_id}"}))
    return t.summary()  # 8 fields, not the 60-field raw record

@mcp.tool()
def search_tickets(query: str, status: str = "open") -> list[dict]:
    """Full-text search over ticket titles and bodies. Returns up to 10
    matches with ID and title only. Use get_ticket for details."""
    return api.search(query, status=status, limit=10)

@mcp.resource("tickets://components")
def components() -> str:
    """Catalog of components and their owners, so Claude can group
    tickets without exploratory searches."""
    return api.components_markdown()

if __name__ == "__main__":
    mcp.run()
