import type { GetLongestCommonSuffixParamsType } from "./get-longest-common-suffix.type.js";
import type { EqualsType } from "../types/equals.type.js";
import { resolveEquals } from "../utils/equality.util.js";
import { readArray, readParams } from "../utils/params.util.js";
import { commonSuffix } from "../utils/sequence.util.js";

/**
 * Returns the shared trailing items, in forward order.
 *
 * Result items come from `first`. Either side not being an array returns
 * `undefined`. The inputs are not mutated.
 *
 * @returns A new array of the shared suffix, or `undefined` when either side is not an array.
 * @throws {@link TypeError} When `equals` is present and is not a function.
 */
export function getLongestCommonSuffix<Item>(
    params: GetLongestCommonSuffixParamsType<Item>,
): Item[] | undefined;
export function getLongestCommonSuffix(input: unknown): unknown[] | undefined;
export function getLongestCommonSuffix(input: unknown): unknown[] | undefined {
    const params = readParams<GetLongestCommonSuffixParamsType<unknown>>(input);
    if (params === undefined) return undefined;
    const first = readArray(params.first);
    const second = readArray(params.second);
    if (first === undefined || second === undefined) return undefined;
    return commonSuffix({
        first,
        second,
        equals: resolveEquals(params.equals as EqualsType<unknown> | undefined),
    });
}
