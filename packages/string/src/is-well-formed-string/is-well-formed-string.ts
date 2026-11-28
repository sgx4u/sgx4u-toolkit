/**
 * Reports whether `value` is a well-formed string of UTF-16 code units.
 *
 * This is `String.prototype.isWellFormed`. A lone surrogate returns
 * `false`. An empty string returns `true`. The input is not changed.
 *
 * @param value - Only a string can match.
 */
export function isWellFormedString(value: unknown): boolean {
    return typeof value === "string" && value.isWellFormed();
}
