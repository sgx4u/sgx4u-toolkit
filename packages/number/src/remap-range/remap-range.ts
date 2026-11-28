/**
 * Maps `value` linearly from `[fromStart, fromEnd]` onto `[toStart, toEnd]`. `amount` is not involved; the source position is the ratio. Set `clamp` to clamp the input to the source range first.
 */
export function remapRange(parameters: {
    value: number;
    fromStart: number;
    fromEnd: number;
    toStart: number;
    toEnd: number;
    clamp?: boolean;
}): number | undefined {
    const {
        value,
        fromStart,
        fromEnd,
        toStart,
        toEnd,
        clamp: shouldClamp = false,
    } = parameters;
    if (
        ![value, fromStart, fromEnd, toStart, toEnd].every((entry) =>
            Number.isFinite(entry),
        )
    ) {
        return undefined;
    }

    if (fromStart === fromEnd) return value === fromStart ? toStart : undefined;

    let source = value;
    if (shouldClamp) {
        const lower = Math.min(fromStart, fromEnd);
        const upper = Math.max(fromStart, fromEnd);
        source = Math.min(Math.max(value, lower), upper);
    }

    const ratio = (source - fromStart) / (fromEnd - fromStart);
    return toStart + ratio * (toEnd - toStart);
}
