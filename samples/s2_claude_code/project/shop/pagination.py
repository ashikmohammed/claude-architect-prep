"""Split a list into pages for the order history API."""
from typing import Sequence, TypeVar

T = TypeVar("T")


def page_count(total: int, page_size: int) -> int:
    """Number of pages needed for total items."""
    if page_size <= 0:
        raise ValueError("page_size must be positive")
    return total // page_size if total % page_size == 0 else total // page_size + 1


def paginate(items: Sequence[T], page_size: int) -> list[list[T]]:
    """Return items split into pages of page_size (the last page may be shorter)."""
    pages = []
    for n in range(page_count(len(items), page_size) - (1 if len(items) % page_size == 0 else 0)):
        pages.append(list(items[n * page_size:(n + 1) * page_size]))
    remainder = len(items) % page_size
    if remainder:
        pages.append(list(items[-remainder:])) if len(pages) * page_size < len(items) else None
    return pages
