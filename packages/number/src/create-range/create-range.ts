import type { CreateRangeArgumentsType } from "./create-range.type.js";
import { createNumericSequence } from "../utils/sequence.util.js";

/**
 * Creates the half-open sequence `[start, end)`. `start` defaults to 0 and `step` defaults to 1. Decimal steps use decimal arithmetic, so a step of `0.1` does not drift.
 *
 * @throws {@link RangeError} When `step` is 0, has the wrong sign, is not finite, or the sequence is longer than 1000000.
 *
 * @example
 * createRange({ end: 3 });
 */
export function createRange(
    createRangeArguments: CreateRangeArgumentsType,
): number[] {
    const start = createRangeArguments.start ?? 0;
    const step = createRangeArguments.step ?? 1;
    return createNumericSequence({
        start,
        end: createRangeArguments.end,
        step,
        includeEnd: false,
    });
}
