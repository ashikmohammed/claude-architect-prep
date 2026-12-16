"""In-memory CRM, orders, payments and helpdesk for the support agent.

The data is invented. Swap each class for your real client; the agent only
depends on the method names and return shapes used here.
"""
import json
import time
from dataclasses import dataclass
from pathlib import Path

OUT = Path(__file__).parent / "out"

DAY = 86_400
NOW = int(time.time())


@dataclass
class Customer:
    id: str
    name: str
    email: str
    verified: bool


CUSTOMERS = {
    "alex@example.com": Customer("C-100", "Alex Kim", "alex@example.com", True),
    "jordan@example.com": Customer("C-200", "Jordan Diaz", "jordan@example.com", True),
    "sam@example.com": Customer("C-300", "Sam Patel", "sam@example.com", False),
}


def _raw_order(order_id, customer_id, item, amount, status, days_ago, carrier):
    """A wide record, like most order systems return (~40 fields)."""
    record = {
        "order_id": order_id,
        "customer_id": customer_id,
        "item": item,
        "amount": amount,
        "currency": "USD",
        "status": status,
        "placed": NOW - days_ago * DAY,
        "carrier_status": carrier,
    }
    # Fields the agent never needs. The PostToolUse hook drops them.
    record.update({f"warehouse_field_{i}": f"value-{i}" for i in range(32)})
    return record


ORDERS = {
    "A-4471": _raw_order("A-4471", "C-100", "Wireless headphones", 89.00,
                         "delivered", 6, "delivered to front door"),
    "B-9902": _raw_order("B-9902", "C-200", "Laptop, 16 inch", 1240.00,
                         "delivered", 4, "delivered, signed by J. DIAZ"),
    "C-1200": _raw_order("C-1200", "C-300", "Desk lamp", 35.00,
                         "shipped", 2, "in transit"),
}


class CRM:
    def find(self, email):
        return CUSTOMERS.get(email.strip().lower())


class Orders:
    def get(self, order_id):
        return ORDERS.get(order_id.strip().upper())


class Declined(Exception):
    pass


class Payments:
    """Times out on the first attempt for each order, then succeeds.

    That makes the structured, retryable error path happen on every run.
    """
    Declined = Declined

    def __init__(self):
        self.attempts = {}
        self.issued = []

    def refund(self, order_id, amount, timeout=10):
        order = ORDERS.get(order_id)
        if order is None:
            raise Declined(f"No order {order_id}")
        if amount > order["amount"]:
            raise Declined(f"Refund {amount:.2f} is more than the order total {order['amount']:.2f}")
        n = self.attempts.get(order_id, 0) + 1
        self.attempts[order_id] = n
        if n == 1:
            raise TimeoutError(f"payment service did not answer in {timeout}s")
        refund_id = f"RF-{order_id}-{n}"
        self.issued.append({"refund_id": refund_id, "order_id": order_id, "amount": amount})
        return refund_id


class Helpdesk:
    """Writes each handoff to out/tickets.json so you can read what a person would get."""

    def __init__(self):
        self.tickets = []

    def create(self, handoff):
        ticket_id = f"HD-{len(self.tickets) + 1:03d}"
        self.tickets.append({"ticket": ticket_id, **handoff})
        OUT.mkdir(exist_ok=True)
        (OUT / "tickets.json").write_text(json.dumps(self.tickets, indent=2))
        return ticket_id
