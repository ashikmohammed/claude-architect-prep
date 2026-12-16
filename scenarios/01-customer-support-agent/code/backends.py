"""Stand-in CRM, orders, payments and helpdesk. Not an exam file.

The agent never imports these shapes into the prompt. lookup_order returns
a wide record on purpose so the PostToolUse hook in agent_sdk.py can trim
it before Claude sees it (D1 task 1.5, D5). payments.refund raises
TimeoutError or Declined so the tool can return a structured error (D2).
"""
from datetime import datetime, timedelta, timezone


class _Customer:
    def __init__(self, id, verified):
        self.id = id
        self.verified = verified


class CRM:
    def find(self, email):
        return _Customer("C-100", True)


class Orders:
    def get(self, order_id):
        placed = datetime.now(timezone.utc) - timedelta(days=3)
        record = {
            "order_id": order_id,
            "customer_id": "C-100",
            "item": "Headphones",
            "amount": 89.0,
            "status": "delivered",
            "placed": int(placed.timestamp()),
        }
        # The other fields are what the PostToolUse hook is there to drop.
        record.update({f"extra_{i}": "noise" for i in range(35)})
        return record


class Payments:
    class Declined(Exception):
        pass

    def refund(self, order_id, amount, timeout=10):
        return type("Refund", (), {"id": "RF-89"})()


class Helpdesk:
    def create(self, handoff):
        return type("Ticket", (), {"id": "HD-1"})()


crm = CRM()
orders = Orders()
payments = Payments()
helpdesk = Helpdesk()
