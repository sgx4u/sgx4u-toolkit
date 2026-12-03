/**
 * Levenshtein distance between two unit sequences.
 *
 * A substitution, insertion, or deletion costs 1. Equal sequences return 0.
 */
export function levenshteinDistance({
    left,
    right,
}: {
    left: readonly string[];
    right: readonly string[];
}): number {
    const differing = removeSharedEnds({ left, right });
    if (differing.left.length === 0) return differing.right.length;
    if (differing.right.length === 0) return differing.left.length;

    let previous = Array.from(
        { length: differing.right.length + 1 },
        (_, index) => index,
    );
    for (let leftIndex = 0; leftIndex < differing.left.length; leftIndex += 1) {
        const current = [leftIndex + 1];
        const leftUnit = differing.left[leftIndex];
        for (
            let rightIndex = 0;
            rightIndex < differing.right.length;
            rightIndex += 1
        ) {
            const substitution =
                (previous[rightIndex] as number) +
                (leftUnit === differing.right[rightIndex] ? 0 : 1);
            const deletion = (current[rightIndex] as number) + 1;
            const insertion = (previous[rightIndex + 1] as number) + 1;
            current.push(Math.min(substitution, deletion, insertion));
        }
        previous = current;
    }

    return previous[differing.right.length] as number;
}

/**
 * Removes the prefix and suffix both sequences share. Edits never need to
 * touch them, so the distance of what is left is the distance of the
 * whole, and equal or nearly equal inputs skip most of the table.
 */
function removeSharedEnds({
    left,
    right,
}: {
    left: readonly string[];
    right: readonly string[];
}): { left: readonly string[]; right: readonly string[] } {
    let start = 0;
    while (
        start < left.length &&
        start < right.length &&
        left[start] === right[start]
    ) {
        start += 1;
    }

    let leftEnd = left.length;
    let rightEnd = right.length;
    while (
        leftEnd > start &&
        rightEnd > start &&
        left[leftEnd - 1] === right[rightEnd - 1]
    ) {
        leftEnd -= 1;
        rightEnd -= 1;
    }

    return {
        left: left.slice(start, leftEnd),
        right: right.slice(start, rightEnd),
    };
}

/**
 * Damerau-Levenshtein distance: insertions, deletions, substitutions, and
 * transpositions of two adjacent units each cost 1, and text may still be
 * edited between the swapped units, so `"ca"` to `"abc"` is 2.
 *
 * This is the unrestricted distance (Lowrance-Wagner), not the optimal
 * string alignment variant, so it obeys the triangle inequality. The table
 * holds `(left + 2) * (right + 2)` 32-bit integers after shared ends are
 * removed.
 */
export function damerauLevenshteinDistance({
    left,
    right,
}: {
    left: readonly string[];
    right: readonly string[];
}): number {
    const differing = removeSharedEnds({ left, right });
    const leftLength = differing.left.length;
    const rightLength = differing.right.length;
    if (leftLength === 0) return rightLength;
    if (rightLength === 0) return leftLength;

    const impossibleDistance = leftLength + rightLength;
    const width = rightLength + 2;
    // Row and column 0 hold the impossible distance as a sentinel. Cell
    // (leftIndex + 1, rightIndex + 1) holds the distance between prefixes.
    const distances = new Int32Array((leftLength + 2) * width);
    distances[0] = impossibleDistance;
    for (let leftIndex = 0; leftIndex <= leftLength; leftIndex += 1) {
        distances[(leftIndex + 1) * width] = impossibleDistance;
        distances[(leftIndex + 1) * width + 1] = leftIndex;
    }

    for (let rightIndex = 0; rightIndex <= rightLength; rightIndex += 1) {
        distances[rightIndex + 1] = impossibleDistance;
        distances[width + rightIndex + 1] = rightIndex;
    }

    const lastRowByUnit = new Map<string, number>();
    for (let leftIndex = 1; leftIndex <= leftLength; leftIndex += 1) {
        const leftUnit = differing.left[leftIndex - 1] as string;
        let lastMatchingColumn = 0;
        for (let rightIndex = 1; rightIndex <= rightLength; rightIndex += 1) {
            const rightUnit = differing.right[rightIndex - 1] as string;
            const swapRow = lastRowByUnit.get(rightUnit) ?? 0;
            const swapColumn = lastMatchingColumn;
            const cost = leftUnit === rightUnit ? 0 : 1;
            if (cost === 0) lastMatchingColumn = rightIndex;

            distances[(leftIndex + 1) * width + rightIndex + 1] = Math.min(
                (distances[leftIndex * width + rightIndex] as number) + cost,
                (distances[(leftIndex + 1) * width + rightIndex] as number) + 1,
                (distances[leftIndex * width + rightIndex + 1] as number) + 1,
                (distances[swapRow * width + swapColumn] as number) +
                    (leftIndex - swapRow - 1) +
                    1 +
                    (rightIndex - swapColumn - 1),
            );
        }
        lastRowByUnit.set(leftUnit, leftIndex);
    }

    return distances[(leftLength + 1) * width + rightLength + 1] as number;
}

/**
 * Hamming distance.
 *
 * @returns The number of differing positions, or `undefined` when the lengths differ.
 */
export function hammingDistance({
    left,
    right,
}: {
    left: readonly string[];
    right: readonly string[];
}): number | undefined {
    if (left.length !== right.length) return undefined;

    let distance = 0;
    for (let index = 0; index < left.length; index += 1) {
        if (left[index] !== right[index]) {
            distance += 1;
        }
    }

    return distance;
}

/**
 * Jaro-Winkler similarity from 0 to 1.
 *
 * The prefix scale is 0.1 and the shared prefix is capped at 4 units.
 *
 * @returns 1 when both sequences are empty or equal, otherwise the similarity.
 */
export function jaroWinklerSimilarity({
    left,
    right,
}: {
    left: readonly string[];
    right: readonly string[];
}): number {
    if (left.length === 0 && right.length === 0) return 1;

    const jaro = jaroSimilarity({ left, right });
    let prefix = 0;
    const limit = Math.min(4, left.length, right.length);
    while (prefix < limit && left[prefix] === right[prefix]) {
        prefix += 1;
    }

    return jaro + prefix * 0.1 * (1 - jaro);
}

/**
 * Sørensen–Dice coefficient on bigrams, from 0 to 1.
 *
 * @returns 1 when both sequences have no bigrams and are equal, otherwise the coefficient.
 */
export function diceCoefficient({
    left,
    right,
}: {
    left: readonly string[];
    right: readonly string[];
}): number {
    if (left.length < 2 && right.length < 2) {
        return left.length === right.length && left[0] === right[0] ? 1 : 0;
    }

    const leftBigrams = bigramCounts(left);
    const rightBigrams = bigramCounts(right);
    let overlap = 0;
    let leftTotal = 0;
    let rightTotal = 0;
    for (const count of leftBigrams.values()) {
        leftTotal += count;
    }

    for (const count of rightBigrams.values()) {
        rightTotal += count;
    }

    for (const [bigram, count] of leftBigrams) {
        overlap += Math.min(count, rightBigrams.get(bigram) ?? 0);
    }

    return (2 * overlap) / (leftTotal + rightTotal);
}

/**
 * Longest common subsequence, not necessarily contiguous.
 *
 * Ties keep the match that appears first in `left`.
 */
export function longestCommonSubsequence({
    left,
    right,
}: {
    left: readonly string[];
    right: readonly string[];
}): string {
    const rows = left.length + 1;
    const columns = right.length + 1;
    const scores: number[][] = Array.from({ length: rows }, () =>
        Array.from({ length: columns }, () => 0),
    );
    for (let leftIndex = left.length - 1; leftIndex >= 0; leftIndex -= 1) {
        for (
            let rightIndex = right.length - 1;
            rightIndex >= 0;
            rightIndex -= 1
        ) {
            const row = scores[leftIndex] as number[];
            const nextRow = scores[leftIndex + 1] as number[];
            if (left[leftIndex] === right[rightIndex]) {
                row[rightIndex] = (nextRow[rightIndex + 1] as number) + 1;
            } else {
                row[rightIndex] = Math.max(
                    nextRow[rightIndex] as number,
                    row[rightIndex + 1] as number,
                );
            }
        }
    }

    const units: string[] = [];
    let leftIndex = 0;
    let rightIndex = 0;
    while (leftIndex < left.length && rightIndex < right.length) {
        if (left[leftIndex] === right[rightIndex]) {
            units.push(left[leftIndex] as string);
            leftIndex += 1;
            rightIndex += 1;
        } else if (
            ((scores[leftIndex + 1] as number[])[rightIndex] as number) >=
            ((scores[leftIndex] as number[])[rightIndex + 1] as number)
        ) {
            leftIndex += 1;
        } else {
            rightIndex += 1;
        }
    }

    return units.join("");
}

/**
 * Normalized Levenshtein similarity from 0 to 1.
 *
 * @returns 1 when both are empty. Otherwise `1 - distance / max(length, length)`.
 */
export function normalizedLevenshteinSimilarity({
    left,
    right,
}: {
    left: readonly string[];
    right: readonly string[];
}): number {
    const longest = Math.max(left.length, right.length);
    if (longest === 0) return 1;

    return 1 - levenshteinDistance({ left, right }) / longest;
}

/** Jaro similarity from 0 to 1. */
function jaroSimilarity({
    left,
    right,
}: {
    left: readonly string[];
    right: readonly string[];
}): number {
    if (left.length === 0 || right.length === 0) return 0;

    const matchDistance = Math.max(
        0,
        Math.floor(Math.max(left.length, right.length) / 2) - 1,
    );
    const leftMatches = Array.from({ length: left.length }, () => false);
    const rightMatches = Array.from({ length: right.length }, () => false);
    let matches = 0;
    for (let leftIndex = 0; leftIndex < left.length; leftIndex += 1) {
        const start = Math.max(0, leftIndex - matchDistance);
        const end = Math.min(right.length - 1, leftIndex + matchDistance);
        for (let rightIndex = start; rightIndex <= end; rightIndex += 1) {
            if (
                rightMatches[rightIndex] === true ||
                left[leftIndex] !== right[rightIndex]
            ) {
                continue;
            }
            leftMatches[leftIndex] = true;
            rightMatches[rightIndex] = true;
            matches += 1;
            break;
        }
    }

    if (matches === 0) return 0;

    let transpositions = 0;
    let rightIndex = 0;
    for (let leftIndex = 0; leftIndex < left.length; leftIndex += 1) {
        if (leftMatches[leftIndex] !== true) {
            continue;
        }

        while (rightMatches[rightIndex] !== true) {
            rightIndex += 1;
        }

        if (left[leftIndex] !== right[rightIndex]) {
            transpositions += 1;
        }
        rightIndex += 1;
    }

    const transpositionCount = transpositions / 2;
    return (
        (matches / left.length +
            matches / right.length +
            (matches - transpositionCount) / matches) /
        3
    );
}

/** Counts adjacent unit pairs. */
function bigramCounts(units: readonly string[]): Map<string, number> {
    const counts = new Map<string, number>();
    for (let index = 0; index < units.length - 1; index += 1) {
        const bigram = `${units[index] as string}\u0000${units[index + 1] as string}`;
        counts.set(bigram, (counts.get(bigram) ?? 0) + 1);
    }

    return counts;
}
