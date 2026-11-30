import type { NormalizeArgumentsType } from "./normalize.type.js";
import { remapRange } from "../remap-range/remap-range.js";

/**
 * Maps `value` from `[start, end]` onto `[0, 1]`. A zero-length source returns `0` only when `value` is exactly `start`.
 */
export function normalize(
    normalizeArguments: NormalizeArgumentsType,
): number | undefined {
    return remapRange({
        value: normalizeArguments.value,
        fromStart: normalizeArguments.start,
        fromEnd: normalizeArguments.end,
        toStart: 0,
        toEnd: 1,
    });
}
