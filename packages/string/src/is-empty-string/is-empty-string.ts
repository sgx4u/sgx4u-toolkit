/**
 * Reports whether `value` is exactly the empty string.
 *
 * A non-string returns `false`. The input is not changed.
 */
export function isEmptyString(value: unknown): boolean {
    return value === "";
}
