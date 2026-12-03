import type { InterpolateInverseArgumentsType } from "./interpolate-inverse.type.js";
import { readAmountBetween } from "../utils/interpolation.util.js";
/**
 * Returns the amount that maps `start` to `end` through `value`. When all three are equal the result is `0`.
 */
export function interpolateInverse(
    interpolateInverseArguments: InterpolateInverseArgumentsType,
): number | undefined {
    const { start, end, value } = interpolateInverseArguments;
    if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        !Number.isFinite(value)
    ) {
        return undefined;
    }

    if (start === end) return value === start ? 0 : undefined;

    const amount = readAmountBetween({ start, end, value });

    return Number.isFinite(amount) ? amount : undefined;
}
