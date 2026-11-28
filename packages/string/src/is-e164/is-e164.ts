/**
 * Reports whether `value` has an E.164 shape.
 *
 * An optional leading `+` is followed by 8 to 15 digits, and the first
 * digit is not zero. No spaces or punctuation are accepted. The check is
 * the shape only: it does not look up a country plan. A non-string
 * returns `false`. The input is not changed.
 */
export function isE164(value: unknown): boolean {
    return typeof value === "string" && /^\+?[1-9]\d{7,14}$/u.test(value);
}
