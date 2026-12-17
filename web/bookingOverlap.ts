/** Effective booking-overlap (canon potok247-crm/docs/booking-overlap.md). */

export type OverlapChoice = "inherit" | "allow" | "deny";

/** Org missing key = allow. */
export function orgAllowBookingOverlap(value: boolean | null | undefined): boolean {
  return value !== false;
}

/** Specialist override if set, else org (missing org key = allow). */
export function effectiveBookingOverlap(
  specialist: boolean | null | undefined,
  org: boolean | null | undefined,
): boolean {
  if (specialist === true || specialist === false) return specialist;
  return orgAllowBookingOverlap(org);
}

export function choiceFromOverride(value: boolean | null | undefined): OverlapChoice {
  if (value === true) return "allow";
  if (value === false) return "deny";
  return "inherit";
}

export function overrideFromChoice(choice: OverlapChoice): boolean | null {
  if (choice === "allow") return true;
  if (choice === "deny") return false;
  return null;
}

export function overlapChoiceLabel(choice: OverlapChoice): string {
  if (choice === "allow") return "Разрешить";
  if (choice === "deny") return "Запретить";
  return "Как в организации";
}
