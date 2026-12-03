/**
 * Reports whether `value` is a string with at least one UTF-16 code unit.
 *
 * Whitespace counts as content. A non-string returns `false`. The input is
 * not changed.
 */
export function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.length > 0;
}
