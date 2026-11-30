/**
 * Reports whether `codePoint` falls inside a sorted, non-overlapping list of
 * inclusive ranges.
 */
export function codePointInRanges(
    codePoint: number,
    ranges: readonly (readonly [number, number])[],
): boolean {
    let low = 0;
    let high = ranges.length - 1;

    while (low <= high) {
        const middle = Math.floor((low + high) / 2);
        const range = ranges[middle];
        if (range === undefined) return false;
        if (codePoint < range[0]) {
            high = middle - 1;
            continue;
        }
        if (codePoint > range[1]) {
            low = middle + 1;
            continue;
        }
        return true;
    }

    return false;
}
