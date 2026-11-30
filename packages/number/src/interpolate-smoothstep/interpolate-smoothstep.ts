import type { InterpolateSmoothstepArgumentsType } from "./interpolate-smoothstep.type.js";
/**
 * Interpolates with the Hermite smoothstep curve after clamping `amount` to `[0, 1]`.
 */
export function interpolateSmoothstep(
    interpolateSmoothstepArguments: InterpolateSmoothstepArgumentsType,
): number | undefined {
    const { start, end, amount } = interpolateSmoothstepArguments;
    if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        !Number.isFinite(amount)
    ) {
        return undefined;
    }

    const clamped = Math.min(1, Math.max(0, amount));
    const curved = clamped * clamped * (3 - 2 * clamped);
    return start + (end - start) * curved;
}
