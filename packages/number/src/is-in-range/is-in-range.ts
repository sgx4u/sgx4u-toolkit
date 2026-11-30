import type { IsInRangeArgumentsType } from "./is-in-range.type.js";
/**
 * Reports whether `value` lies in the range. The range is half-open `[start, end)` unless `includeStart` or `includeEnd` says otherwise.
 */
export function isInRange(isInRangeArguments: IsInRangeArgumentsType): boolean {
    const {
        value,
        start,
        end,
        includeStart = true,
        includeEnd = false,
    } = isInRangeArguments;
    if (
        !Number.isFinite(value) ||
        !Number.isFinite(start) ||
        !Number.isFinite(end)
    ) {
        return false;
    }

    const afterStart = includeStart ? value >= start : value > start;
    const beforeEnd = includeEnd ? value <= end : value < end;
    return afterStart && beforeEnd;
}
