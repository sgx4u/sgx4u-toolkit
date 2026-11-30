import type { IsInRangeBigIntArgumentsType } from "./is-in-range-big-int.type.js";
/** Reports whether a bigint lies in a half-open range by default. */
export function isInRangeBigInt(
    isInRangeBigIntArguments: IsInRangeBigIntArgumentsType,
): boolean {
    const {
        value,
        start,
        end,
        includeStart = true,
        includeEnd = false,
    } = isInRangeBigIntArguments;
    const afterStart = includeStart ? value >= start : value > start;
    const beforeEnd = includeEnd ? value <= end : value < end;

    return afterStart && beforeEnd;
}
