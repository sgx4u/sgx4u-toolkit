/**
 * Reports whether `value` is a CUID.
 *
 * The first character is `c` and the other 24 characters are lowercase
 * letters or digits. The length is 25. A non-string returns `false`.
 * The input is not changed.
 */
export function isCUID(value: unknown): boolean {
    return typeof value === "string" && /^c[a-z0-9]{24}$/u.test(value);
}
