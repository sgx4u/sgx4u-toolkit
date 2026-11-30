/**
 * Negates a primitive boolean, with the same result as `toggle`.
 *
 * `toggle` returns the same result. `not` is the logic-gate name. A value
 * that is not a primitive boolean returns `undefined`. The function does
 * not coerce with `!!` and never throws.
 *
 * @example
 * not(true); // false
 */
export function not(value: unknown): boolean | undefined {
    if (typeof value !== "boolean") return undefined;
    return !value;
}
