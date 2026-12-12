import json
from mcp.server.mcpserver import MCPServer          # mcp >= 2 (was FastMCP in 1.x)
from mcp.server.mcpserver.exceptions import ToolError
from tickets_api import api  # your ticket system client (a local mock here)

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
