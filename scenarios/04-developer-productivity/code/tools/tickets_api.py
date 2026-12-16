"""In-memory ticket system the MCP server calls. Not the exam file.

The exam point is next door, in tickets_server.py (D2): tool descriptions
decide when Claude calls get_ticket vs search_tickets, a missing ticket is
a structured error, and components_markdown() is the catalog resource.

Replace this module with the real client. The shapes stay the same:
get() returns an object with summary(), or None; search() returns
short rows; components_markdown() is the catalog resource.
"""


class Ticket:
    def __init__(self, ticket_id, title, status, reporter, commits):
        self.ticket_id = ticket_id
        self.title = title
        self.status = status
        self.reporter = reporter
        self.commits = commits

    def summary(self):
        return {
            "id": self.ticket_id,
            "title": self.title,
            "status": self.status,
            "reporter": self.reporter,
            "commits": self.commits,
        }


TICKETS = [
    Ticket("PAY-142", "Retry drops the last attempt", "open", "sam", ["abc123"]),
    Ticket("WEB-18", "Login redirect loops on expired session", "open", "lee", ["def456"]),
    Ticket("OPS-3", "Disk alert on the payments host", "closed", "sam", []),
]

COMPONENTS = """# Components
- payments: sam
- web: lee
- ops: sam
"""


class API:
    def get(self, ticket_id):
        for ticket in TICKETS:
            if ticket.ticket_id == ticket_id:
                return ticket
        return None

    def search(self, query, status="open", limit=10):
        needle = query.lower()
        rows = []
        for ticket in TICKETS:
            if status and ticket.status != status:
                continue
            if needle and needle not in ticket.title.lower() and needle not in ticket.ticket_id.lower():
                continue
            rows.append({"id": ticket.ticket_id, "title": ticket.title})
            if len(rows) >= limit:
                break
        return rows

    def components_markdown(self):
        return COMPONENTS


api = API()
