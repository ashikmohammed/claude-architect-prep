"""Order history: the one caller of paginate in this project."""
from shop.money import format_cents
from shop.pagination import paginate


def history_pages(orders: list[dict], page_size: int = 10) -> list[list[str]]:
    """Each order as a display line, split into pages."""
    lines = [f"{o['id']}  {format_cents(o['amount_cents'])}" for o in orders]
    return paginate(lines, page_size)
