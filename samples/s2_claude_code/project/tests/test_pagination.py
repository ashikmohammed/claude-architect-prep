import unittest

from shop.pagination import page_count, paginate


class PaginationTest(unittest.TestCase):
    def test_last_page_is_short_when_total_is_not_a_multiple(self):
        pages = paginate(list(range(23)), 10)
        self.assertEqual([len(p) for p in pages], [10, 10, 3])

    def test_counts_pages_when_total_is_a_multiple(self):
        self.assertEqual(page_count(20, 10), 2)


if __name__ == "__main__":
    unittest.main()
