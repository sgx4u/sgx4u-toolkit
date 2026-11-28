/**
 * Reports whether `value` is RFC 4648 Base32.
 *
 * The alphabet is `A-Z` and `2-7`, compared without case. Padding is
 * optional. When padding is present the total length is a multiple of 8
 * and the pad count matches the body. A non-string returns `false`.
 * The input is not changed.
 */
export function isBase32(value: unknown): boolean {
    return typeof value === "string" && matchesBase32(value);
}

/** Whether `value` is RFC 4648 Base32. */
function matchesBase32(value: string): boolean {
    if (value.length === 0) return true;
    if (!/^[A-Za-z2-7]*={0,6}$/u.test(value)) return false;

    const paddingIndex = value.indexOf("=");
    if (paddingIndex !== -1 && value.length % 8 !== 0) return false;

    // Only 2, 4, 5, or 7 body characters are left over in a final block.
    const remainder = (paddingIndex === -1 ? value.length : paddingIndex) % 8;
    return (
        remainder === 0 ||
        remainder === 2 ||
        remainder === 4 ||
        remainder === 5 ||
        remainder === 7
    );
}
