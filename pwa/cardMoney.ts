import type { Card } from "./api";

function fmtRub(n: unknown): string {
  if (typeof n !== "number" || !Number.isFinite(n) || n <= 0) return "";
  return `${new Intl.NumberFormat("ru-RU").format(n)} ₽`;
}

/** Итог услуг записи: `payment.total_label`, fallback по `total_amount`. Пусто → не показывать. */
export function cardTotalLabel(c: Card): string {
  const label = (c.payment?.total_label || "").trim();
  return label || fmtRub(c.payment?.total_amount);
}

/**
 * Факт оплаты: `payment.paid_label`, fallback по `paid_amount`.
 * Сервер отдаёт пустой label при 0 (unpaid / waived / сторно) — тогда вторую сумму не рисуем.
 */
export function cardPaidLabel(c: Card): string {
  const label = (c.payment?.paid_label || "").trim();
  return label || fmtRub(c.payment?.paid_amount);
}
