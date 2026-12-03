/**
 * Point `amount` of the way from `start` to `end`: `0` is `start`, `1` is
 * `end`, and an amount outside `[0, 1]` extrapolates.
 *
 * The blend `start * (1 - amount) + end * amount` is exact at both ends and
 * cannot overflow for an amount in `[0, 1]`. It replaces `start + (end -
 * start) * amount` at `1`, where the difference can round, and when `end -
 * start` overflows for bounds of opposite sign near the edge of the double
 * range. The caller passes finite numbers, and the result is not finite only
 * when an extrapolation leaves the double range.
 */
export function interpolateBetween({
    start,
    end,
    amount,
}: {
    start: number;
    end: number;
    amount: number;
}): number {
    const span = end - start;
    if (amount !== 1 && Number.isFinite(span)) return start + span * amount;

    return start * (1 - amount) + end * amount;
}

/**
 * How far `value` is from `start` toward `end`, as a fraction of the way.
 *
 * `start` must differ from `end`. The caller passes finite numbers. When a
 * difference overflows, both are halved first, which keeps their ratio.
 */
export function readAmountBetween({
    start,
    end,
    value,
}: {
    start: number;
    end: number;
    value: number;
}): number {
    const span = end - start;
    const offset = value - start;
    if (Number.isFinite(span) && Number.isFinite(offset)) return offset / span;

    return (value / 2 - start / 2) / (end / 2 - start / 2);
}
