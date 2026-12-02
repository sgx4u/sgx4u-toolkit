/**
 * Counts how many leading indexes satisfy `fits`, by bisection.
 *
 * `fits(index)` must hold for a prefix of `0 .. itemCount - 1` and fail
 * after that prefix. When `fits` wraps `countTokens`, a longer prefix
 * must never count fewer tokens than a shorter one that it starts with.
 */
export function countLeadingFits(
    itemCount: number,
    fits: (index: number) => boolean,
): number {
    let matchCount = 0;
    let firstMissIndex = itemCount;
    while (matchCount < firstMissIndex) {
        const middleIndex = Math.floor((matchCount + firstMissIndex) / 2);
        if (fits(middleIndex)) {
            matchCount = middleIndex + 1;
        } else {
            firstMissIndex = middleIndex;
        }
    }
    return matchCount;
}
