"""Фрагменты CRM. Вместо ORM для примера достаточно количества и цены."""

from dataclasses import dataclass

DISC_NONE = "none"
DISC_AMOUNT = "amount"
DISC_PERCENT = "percent"


@dataclass(frozen=True)
class BookingItem:
    qty: int
    unit_price: int


@dataclass(frozen=True)
class Totals:
    subtotal: int
    discount: int
    total: int


def line_sum(item: BookingItem) -> int:
    return max(0, int(item.qty or 0)) * max(0, int(item.unit_price or 0))


def compute_totals(
    items: list[BookingItem],
    *,
    discount_kind: str = DISC_NONE,
    discount_value: int = 0,
    total_override: int | None = None,
) -> Totals:
    """Подытог → скидка → итого. total_override — ручная правка итога."""
    subtotal = sum(line_sum(i) for i in items)
    kind = (discount_kind or DISC_NONE).strip().lower()
    val = max(0, int(discount_value or 0))
    if kind == DISC_PERCENT:
        discount = min(subtotal, (subtotal * min(val, 100)) // 100)
    elif kind == DISC_AMOUNT:
        discount = min(subtotal, val)
    else:
        discount = 0
    total = max(0, subtotal - discount)
    if total_override is not None:
        total = max(0, int(total_override))
    return Totals(subtotal=subtotal, discount=discount, total=total)


class Rejected(Exception):
    def __init__(self, code, message, status=409, **details):
        self.code = code
        self.message = message
        self.status = status
        self.details = details


def allocate(amount: int, bases: list[int]) -> list[int]:
    if amount == 0:
        return [0] * len(bases)
    total = sum(bases)
    if total <= 0:
        raise Rejected("invalid_amount", "Нужна положительная исходная цена услуг", 422)
    shares, tails = zip(*(divmod(amount * base, total) for base in bases), strict=True)
    result = list(shares)
    for index in sorted(range(len(bases)), key=lambda i: (-tails[i], i))[: amount - sum(shares)]:
        result[index] += 1
    return result


def demand_for_services(
    links_by_service: dict[int, list[tuple[int, int]]],
    service_ids: list[int],
) -> dict[int, int]:
    """resource_id → max qty среди услуг записи (канон: max, не сумма)."""
    demand: dict[int, int] = {}
    for sid in service_ids:
        for rid, qty in links_by_service.get(sid, []):
            q = max(1, int(qty or 1))
            if q > demand.get(rid, 0):
                demand[rid] = q
    return demand
