/**
 * Counts how many leading indexes satisfy `fits`.
 *
 * `fits(index)` must hold for a prefix of `0 .. itemCount - 1` and fail
 * after that prefix. When `fits` wraps `countTokens`, a longer prefix
 * must never count fewer tokens than a shorter one that it starts with.
 *
 * The probe sits at twice the matched count, and never past the middle of
 * what is left, so it gallops until `fits` fails and then bisects. The
 * probes stay within about twice the answer, so counting a prefix costs in
 * proportion to the chunk being packed, not to the document behind it. A
 * plain bisection from the middle counted half the document for every chunk.
 */
export function countLeadingFits(
    itemCount: number,
    fits: (index: number) => boolean,
): number {
    let matchCount = 0;
    let firstMissIndex = itemCount;
    while (matchCount < firstMissIndex) {
        const probeIndex = Math.min(
            matchCount * 2,
            Math.floor((matchCount + firstMissIndex) / 2),
        );
        if (fits(probeIndex)) {
            matchCount = probeIndex + 1;
        } else {
            firstMissIndex = probeIndex;
        }
    }
    return matchCount;
}
