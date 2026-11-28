/** Returns the absolute value of a finite number. */
export function getAbsolute(value: number): number | undefined {
    if (!Number.isFinite(value)) return undefined;

    return Math.abs(value);
}
