/**
 * Wraps a validator's mask, which returns `undefined` for an invalid value.
 *
 * A detector only masks values its validator accepted, so the fallback is
 * a guard, not a code path: it hides every character rather than pull in
 * `maskString`.
 */
export function maskWith(
    maskValidValue: (value: string) => string | undefined,
): (value: string) => string {
    return (value) => maskValidValue(value) ?? "*".repeat(value.length);
}
