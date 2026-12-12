"""A local mock of the ticket system client that tickets_server.py imports.

It serves tickets from tickets.json, next to this file, and pads each record
to ~60 fields the way a real ticket API does, so you can see why the server
returns t.summary() instead of the raw record. Replace `api` with a client for
your real system (Jira, Linear, GitHub Issues...); the MCP server stays the same.
"""
import json
import os
import sys
from pathlib import Path

DATA = json.loads((Path(__file__).parent / "tickets.json").read_text())
SUMMARY_FIELDS = ("id", "title", "status", "component", "reporter", "assignee",
                  "priority", "linked_commits")


class Ticket(dict):
    def summary(self):
        return {k: self[k] for k in SUMMARY_FIELDS}


class TicketsAPI:
    def __init__(self, token):
        if not token:  # a real client would refuse to start; the mock only warns
            print("tickets_api: TICKETS_TOKEN is not set (fine for the mock)", file=sys.stderr)
        self.tickets = {t["id"]: t for t in DATA["tickets"]}

    def get(self, ticket_id):
        t = self.tickets.get(ticket_id.strip().upper())
        if t is None:
            return None
        raw = Ticket(t)
        for i in range(60 - len(raw)):
            raw[f"custom_field_{i:02d}"] = None  # the noise a raw record carries
        return raw

    def search(self, query, status="open", limit=10):
        words = query.lower().split()
        hits = [t for t in self.tickets.values()
                if (status == "any" or t["status"] == status)
                and any(w in (t["id"] + " " + t["title"] + " " + t["body"]).lower() for w in words)]
        return [{"id": t["id"], "title": t["title"]} for t in hits[:limit]]

    def components_markdown(self):
        rows = [f"| {c['name']} | {c['prefix']}- | {c['owner']} |" for c in DATA["components"]]
        return "| Component | Ticket prefix | Owner |\n|---|---|---|\n" + "\n".join(rows)


api = TicketsAPI(os.environ.get("TICKETS_TOKEN"))
