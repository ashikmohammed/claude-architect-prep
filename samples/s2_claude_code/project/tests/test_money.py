import unittest

from shop.money import format_cents, to_cents


class MoneyTest(unittest.TestCase):
    def test_parses_dollars_and_cents_when_given_a_price(self):
        self.assertEqual(to_cents("12.50"), 1250)
        self.assertEqual(to_cents("$1,240.00"), 124000)

    def test_formats_with_thousands_separator_when_over_999_dollars(self):
        self.assertEqual(format_cents(124000), "$1,240.00")


if __name__ == "__main__":
    unittest.main()
