"""Money is integer cents everywhere. Never use float for money."""


def to_cents(text: str) -> int:
    """Parse "12.50" or "$1,240.00" into cents (1250, 124000)."""
    cleaned = text.strip().replace("$", "").replace(",", "")
    whole, _, frac = cleaned.partition(".")
    frac = (frac + "00")[:2]
    sign = -1 if whole.startswith("-") else 1
    return sign * (abs(int(whole or "0")) * 100 + int(frac))


def format_cents(cents: int) -> str:
    """Format cents for display: 124000 -> "$1,240.00"."""
    sign = "-" if cents < 0 else ""
    dollars, rest = divmod(abs(cents), 100)
    return f"{sign}${dollars:,}.{rest:02d}"
