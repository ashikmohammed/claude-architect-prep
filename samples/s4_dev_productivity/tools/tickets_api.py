"""Ticket system client, backed by a JSON file (tickets.json) so changes persist.

Replace this module with your real ticket system client. The MCP server only
uses get(), search(), comment() and components_markdown().
"""
import json
import os
from pathlib import Path

DB = Path(os.environ.get("TICKETS_DB", Path(__file__).with_name("tickets.json")))

SEED = {
    "components": {"payments": "sam", "web": "lee", "ops": "sam", "search": "ana"},
    "tickets": [
        {"id": "PAY-142", "title": "Retry drops the last attempt", "status": "open",
         "component": "payments", "reporter": "sam", "priority": "high",
         "body": "with_retry(fn, attempts=3) calls fn only twice when the last attempt "
                 "raises. Seen in refund jobs; refunds silently fail.",
         "commits": ["a41c2e9"], "comments": []},
        {"id": "PAY-150", "title": "Refund amount rounding on currency conversion", "status": "closed",
         "component": "payments", "reporter": "ana", "priority": "medium",
         "body": "Converted refunds lost a cent; fixed by keeping integer cents.",
         "commits": ["9d0b311"], "comments": []},
        {"id": "WEB-18", "title": "Login redirect loops on expired session", "status": "open",
         "component": "web", "reporter": "lee", "priority": "medium",
         "body": "Expired session cookie sends /login -> /account -> /login.",
         "commits": [], "comments": []},
        {"id": "SRCH-7", "title": "Search ignores accented characters", "status": "closed",
         "component": "search", "reporter": "ana", "priority": "low",
         "body": "Queries for 'cafe' miss 'café'. Fixed with Unicode normalisation.",
         "commits": ["c77e012"], "comments": []},
        {"id": "OPS-3", "title": "Disk alert on the payments host", "status": "closed",
         "component": "ops", "reporter": "sam", "priority": "low",
         "body": "Log rotation was off on pay-01.", "commits": [], "comments": []},
    ],
}


def _load():
    if not DB.exists():
        DB.write_text(json.dumps(SEED, indent=2))
    return json.loads(DB.read_text())


def _save(data):
    DB.write_text(json.dumps(data, indent=2))


class API:
    def get(self, ticket_id):
        return next((t for t in _load()["tickets"] if t["id"] == ticket_id.upper()), None)

    def search(self, query, status=None, limit=10):
        needle = query.lower()
        rows = []
        for t in _load()["tickets"]:
            if status and t["status"] != status:
                continue
            text = f"{t['id']} {t['title']} {t['body']} {t['component']}".lower()
            if needle in text:
                rows.append({"id": t["id"], "title": t["title"], "status": t["status"]})
        return rows[:limit]

    def comment(self, ticket_id, author, text):
        data = _load()
        for t in data["tickets"]:
            if t["id"] == ticket_id.upper():
                t["comments"].append({"author": author, "text": text})
                _save(data)
                return len(t["comments"])
        return None

    def components_markdown(self):
        rows = [f"- {c}: owner {o}" for c, o in _load()["components"].items()]
        return "# Components and owners\n" + "\n".join(rows) + "\n"


api = API()
