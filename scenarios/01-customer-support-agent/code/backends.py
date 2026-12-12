"""Local mocks of the business systems the support agent calls.

They stand in for a real CRM, order database, payment provider and helpdesk,
with data from fixtures/*.json, so agent_sdk.py and loop.py run on your machine.
Swap each object for a client of your real system; the agent code does not change.

Behaviour worth knowing for the lab:
- payments.refund times out once for orders with "simulate_timeouts": 1 (A-4471),
  so you can watch the structured "transient, retryable" error and the retry.
- payments.refund raises payments.Declined for a refund larger than the order.
- orders.get pads each record to ~40 fields, like a real order API, so the
  trim_order hook has something to trim.
"""
import json
from dataclasses import dataclass
from pathlib import Path

FIXTURES = Path(__file__).parent / "fixtures"


def _load(name):
    return json.loads((FIXTURES / name).read_text())


@dataclass
class Customer:
    id: str
    verified: bool
    name: str = ""


class CRM:
    def __init__(self):
        self.by_email = {c["email"].lower(): c for c in _load("customers.json")}

    def find(self, email):
        c = self.by_email.get(email.strip().lower())
        if c is None:  # unknown customer: not verified, so the refund gate stays shut
            return Customer(id="unknown", verified=False)
        return Customer(id=c["id"], verified=c["verified"], name=c["name"])


class Orders:
    def __init__(self):
        self.records = _load("orders.json")

    def get(self, order_id):
        r = self.records.get(order_id.strip().upper())
        if r is None:
            return {"order_id": order_id, "item": None, "amount": None,
                    "status": "not_found", "placed": 0}
        raw = {k: v for k, v in r.items() if k != "simulate_timeouts"}
        # The noise a real order API returns: warehouse codes, tax lines, audit fields...
        for i in range(40 - len(raw)):
            raw[f"internal_field_{i:02d}"] = f"value-{i}"
        return raw


@dataclass
class Refund:
    id: str
    order_id: str
    amount: float


class Payments:
    class Declined(Exception):
        """A business-rule refusal from the payment provider. Retrying will not help."""

    def __init__(self, orders):
        self.orders = orders
        self.timeouts_left = {k: v.get("simulate_timeouts", 0) for k, v in orders.records.items()}
        self.issued = []
        self.next_id = 77310

    def refund(self, order_id, amount, timeout=10):
        order = self.orders.records.get(order_id)
        if order is None:
            raise self.Declined(f"No payment found for order {order_id}")
        if self.timeouts_left.get(order_id, 0) > 0:
            self.timeouts_left[order_id] -= 1
            raise TimeoutError(f"payment service did not answer within {timeout}s")
        if amount > order["amount"]:
            raise self.Declined(f"Refund {amount:.2f} is more than the order total {order['amount']:.2f}")
        r = Refund(id=f"R-{self.next_id}", order_id=order_id, amount=amount)
        self.next_id += 1
        self.issued.append(r)
        return r


@dataclass
class Ticket:
    id: str
    handoff: dict


class Helpdesk:
    def __init__(self):
        self.tickets = []

    def create(self, handoff):
        t = Ticket(id=f"HD-{2201 + len(self.tickets)}", handoff=dict(handoff))
        self.tickets.append(t)
        return t


def text_of(tool_response):
    """Pull the text out of a tool result, whatever wrapper it arrives in."""
    if isinstance(tool_response, str):
        return tool_response
    if isinstance(tool_response, dict):
        tool_response = tool_response.get("content", tool_response)
    if isinstance(tool_response, list):
        for block in tool_response:
            if isinstance(block, dict) and block.get("type") == "text":
                return block["text"]
    return json.dumps(tool_response)


crm = CRM()
orders = Orders()
payments = Payments(orders)
helpdesk = Helpdesk()
