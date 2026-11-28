/**
 * Reports whether `value` is a finite number.
 *
 * `NaN` and both infinities return `false`.
 */
export function isFiniteNumber(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value);
}
