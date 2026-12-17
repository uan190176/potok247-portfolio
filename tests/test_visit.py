import unittest
from itertools import product

from crm.visit import BookingItem, Rejected, allocate, compute_totals, demand_for_services


class VisitTest(unittest.TestCase):
    def test_discount(self):
        lines = [BookingItem(1, 1500), BookingItem(2, 500)]
        bill = compute_totals(lines, discount_kind="percent", discount_value=10)
        self.assertEqual((bill.subtotal, bill.discount, bill.total), (2500, 250, 2250))
        self.assertEqual(allocate(bill.discount, [1500, 1000]), [150, 100])

    def test_limit(self):
        for kind in ("amount", "percent"):
            bill = compute_totals([BookingItem(1, 120)], discount_kind=kind, discount_value=999)
            self.assertEqual((bill.discount, bill.total), (120, 0))

    def test_remainder(self):
        self.assertEqual(allocate(100, [500, 500, 500]), [34, 33, 33])
        self.assertEqual(allocate(7, [1, 2, 3]), [1, 2, 4])

    def test_conservation(self):
        for bases in product(range(6), repeat=3):
            for amount in range(sum(bases) + 1):
                parts = allocate(amount, list(bases))
                self.assertEqual(sum(parts), amount)
                self.assertTrue(all(0 <= part <= base for part, base in zip(parts, bases, strict=True)))

    def test_no_basis(self):
        with self.assertRaises(Rejected) as error:
            allocate(1, [0, 0])
        self.assertEqual(error.exception.status, 422)

    def test_shared_equipment(self):
        services = {1: [(10, 1)], 2: [(10, 2), (20, 1)]}
        self.assertEqual(demand_for_services(services, [1, 2]), {10: 2, 20: 1})
