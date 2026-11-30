import type { CreateInclusiveRangeArgumentsType } from "./create-inclusive-range.type.js";
import { createNumericSequence } from "../utils/sequence.util.js";

/**
 * Creates the closed sequence `[start, end]`. `end` is included when it lands on a step.
 *
 * @throws {@link RangeError} When `step` is 0, has the wrong sign, is not finite, or the sequence is longer than 1000000.
 */
export function createInclusiveRange(
    createInclusiveRangeArguments: CreateInclusiveRangeArgumentsType,
): number[] {
    return createNumericSequence({
        start: createInclusiveRangeArguments.start,
        end: createInclusiveRangeArguments.end,
        step: createInclusiveRangeArguments.step ?? 1,
        includeEnd: true,
    });
}
