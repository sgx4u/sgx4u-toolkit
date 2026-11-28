/**
 * Reports whether `value` is a string primitive, including an empty string.
 *
 * A non-string returns `false`. The input is not changed.
 */
export function isString(value: unknown): value is string {
    return typeof value === "string";
}
