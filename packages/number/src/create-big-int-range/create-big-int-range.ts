import type { CreateBigIntRangeArgumentsType } from "./create-big-int-range.type.js";
import { createBigIntSequence } from "../utils/sequence.util.js";

/**
 * Creates the half-open bigint sequence `[start, end)`. `step` defaults to `1n`. A sequence longer than 1000000 throws.
 *
 * @throws {@link RangeError} When `step` is `0n`, has the wrong sign, or the sequence is longer than 1000000.
 */
export function createBigIntRange(
    createBigIntRangeArguments: CreateBigIntRangeArgumentsType,
): bigint[] {
    return createBigIntSequence({
        start: createBigIntRangeArguments.start,
        end: createBigIntRangeArguments.end,
        step: createBigIntRangeArguments.step ?? 1n,
        functionName: "createBigIntRange",
    });
}
