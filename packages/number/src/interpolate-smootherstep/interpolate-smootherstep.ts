import type { InterpolateSmootherstepArgumentsType } from "./interpolate-smootherstep.type.js";
/**
 * Interpolates with the Ken Perlin smootherstep curve after clamping `amount` to `[0, 1]`.
 */
export function interpolateSmootherstep(
    interpolateSmootherstepArguments: InterpolateSmootherstepArgumentsType,
): number | undefined {
    const { start, end, amount } = interpolateSmootherstepArguments;
    if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        !Number.isFinite(amount)
    ) {
        return undefined;
    }

    const clamped = Math.min(1, Math.max(0, amount));
    const curved =
        clamped * clamped * clamped * (clamped * (clamped * 6 - 15) + 10);
    return start + (end - start) * curved;
}
