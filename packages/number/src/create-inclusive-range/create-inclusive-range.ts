import type { CreateInclusiveRangeArgumentsType } from "./create-inclusive-range.type.js";
import { createNumericSequence } from "../utils/sequence.util.js";

/**
 * Creates the closed sequence `[start, end]`. `end` is included when it lands on a step.
 *
 * @throws {@link RangeError} When `start`, `end`, or `step` is not finite, `step` is 0 or has the wrong sign, or the sequence is longer than 1000000.
 */
export function createInclusiveRange(
    createInclusiveRangeArguments: CreateInclusiveRangeArgumentsType,
): number[] {
    return createNumericSequence({
        start: createInclusiveRangeArguments.start,
        end: createInclusiveRangeArguments.end,
        step: createInclusiveRangeArguments.step ?? 1,
        includeEnd: true,
        functionName: "createInclusiveRange",
    });
}
