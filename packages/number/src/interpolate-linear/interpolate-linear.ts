import type { InterpolateLinearArgumentsType } from "./interpolate-linear.type.js";
/**
 * Returns `start + (end - start) * amount`. `amount` is not clamped, so the result can leave the segment.
 */
export function interpolateLinear(
    interpolateLinearArguments: InterpolateLinearArgumentsType,
): number | undefined {
    const { start, end, amount } = interpolateLinearArguments;
    if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        !Number.isFinite(amount)
    ) {
        return undefined;
    }

    return start + (end - start) * amount;
}
