/**
 * Sums bigints. An empty list is `0n`.
 */
export function sumBigInt(values: readonly bigint[]): bigint {
    let total = 0n;
    for (const value of values) {
        total += value;
    }

    return total;
}
