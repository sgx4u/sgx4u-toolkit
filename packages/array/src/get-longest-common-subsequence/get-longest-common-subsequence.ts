import type { GetLongestCommonSubsequenceParamsType } from "./get-longest-common-subsequence.type.js";
import type { EqualsType } from "../types/equals.type.js";
import { resolveEquals } from "../utils/equality.util.js";
import { readArray, readParams } from "../utils/params.util.js";
import { longestCommonSubsequence } from "../utils/sequence.util.js";

/**
 * Returns one longest common subsequence.
 *
 * Result items come from `first`. When several subsequences have the same
 * length, earlier items of `first` are preferred. Either side not being an
 * array returns `undefined`. The inputs are not mutated.
 *
 * @returns A new array of shared items, or `undefined` when either side is not an array.
 * @throws {@link TypeError} When `equals` is present and is not a function.
 */
export function getLongestCommonSubsequence<Item>(
    params: GetLongestCommonSubsequenceParamsType<Item>,
): Item[] | undefined;
export function getLongestCommonSubsequence(
    input: unknown,
): unknown[] | undefined;
export function getLongestCommonSubsequence(
    input: unknown,
): unknown[] | undefined {
    const params =
        readParams<GetLongestCommonSubsequenceParamsType<unknown>>(input);
    if (params === undefined) return undefined;
    const first = readArray(params.first);
    const second = readArray(params.second);
    if (first === undefined || second === undefined) return undefined;
    return longestCommonSubsequence({
        first,
        second,
        equals: resolveEquals(params.equals as EqualsType<unknown> | undefined),
    });
}
