/**
 * Reports whether `value` is a ULID.
 *
 * A ULID is 26 Crockford base32 characters: digits, `A` through `H`,
 * `J`, `K`, `M`, `N`, `P` through `T`, and `V` through `Z`. `I`, `L`,
 * `O`, and `U` are excluded. Matching is case-insensitive. A non-string
 * returns `false`. The input is not changed.
 */
export function isULID(value: unknown): boolean {
    return (
        typeof value === "string" && /^[0-9A-HJKMNP-TV-Z]{26}$/iu.test(value)
    );
}
