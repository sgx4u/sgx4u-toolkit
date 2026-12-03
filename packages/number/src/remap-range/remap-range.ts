import type { RemapRangeArgumentsType } from "./remap-range.type.js";
import {
    interpolateBetween,
    readAmountBetween,
} from "../utils/interpolation.util.js";
/**
 * Maps `value` linearly from `[fromStart, fromEnd]` onto `[toStart, toEnd]`. `amount` is not involved; the source position is the ratio. Set `clamp` to clamp the input to the source range first.
 */
export function remapRange(
    remapRangeArguments: RemapRangeArgumentsType,
): number | undefined {
    const {
        value,
        fromStart,
        fromEnd,
        toStart,
        toEnd,
        clamp: shouldClamp = false,
    } = remapRangeArguments;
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

    const ratio = readAmountBetween({
        start: fromStart,
        end: fromEnd,
        value: source,
    });
    const result = interpolateBetween({
        start: toStart,
        end: toEnd,
        amount: ratio,
    });

    return Number.isFinite(result) ? result : undefined;
}
