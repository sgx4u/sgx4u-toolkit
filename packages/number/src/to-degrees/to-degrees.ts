/**
 * Converts radians to degrees. A non-finite value returns `undefined`.
 */
export function toDegrees(radians: number): number | undefined {
    if (!Number.isFinite(radians)) return undefined;

    return (radians * 180) / Math.PI;
}
