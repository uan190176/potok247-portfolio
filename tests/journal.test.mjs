import test from "node:test";
import assert from "node:assert/strict";
import { bookingStartSuggestions } from "../pwa/bookingStartSuggestions.ts";
import { journalAxisBounds } from "../pwa/journalAxis.ts";
import { cardPaidLabel, cardTotalLabel } from "../pwa/cardMoney.ts";
import { effectiveBookingOverlap, overrideFromChoice, choiceFromOverride } from "../web/bookingOverlap.ts";

test("Шаг 15 минут, перерыв с 12:00 до 12:30", () => {
  const shift = { is_working: true, breaks: [{ start: 720, end: 750 }] };
  assert.deepEqual(bookingStartSuggestions(701, 15, shift), [705, 750, 765]);
});

test("Конец смены исключён, в выходной подсказок нет", () => {
  assert.deepEqual(bookingStartSuggestions(705, 15, { end_min: 720 }), [705]);
  assert.deepEqual(bookingStartSuggestions(705, 15, { is_working: false }), []);
});

test("Видны ранний визит и позднее окончание работы", () => {
  const column = { schedule: {}, cards: [{ start_min: 480, end_min: 540 }, { start_min: 1250, end_min: 1320 }] };
  assert.deepEqual(journalAxisBounds(null, [column], 15), { start: 435, end: 1365 });
});

test("Приоритет специалиста и наследование политики организации", () => {
  for (const value of [null, true, false]) {
    assert.equal(overrideFromChoice(choiceFromOverride(value)), value);
    for (const org of [undefined, true, false]) {
      assert.equal(effectiveBookingOverlap(value, org), value ?? org ?? true);
    }
  }
});

test("Сумма услуг и фактическая оплата отображаются независимо", () => {
  const card = { payment: { total_label: "2 250 ₽", paid_amount: 0 } };
  assert.equal(cardTotalLabel(card), "2 250 ₽");
  assert.equal(cardPaidLabel(card), "");
  card.payment.paid_amount = 500;
  assert.equal(cardPaidLabel(card), "500 ₽");
});
