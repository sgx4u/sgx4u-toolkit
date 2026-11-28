import type { GetLongestCommonPrefixParamsType } from "./get-longest-common-prefix.type.js";
import type { EqualsType } from "../types/equals.type.js";
import { resolveEquals } from "../utils/equality.util.js";
import { readArray, readParams } from "../utils/params.util.js";
import { commonPrefix } from "../utils/sequence.util.js";

/**
 * Returns the shared leading items.
 *
 * Result items come from `first`. Either side not being an array returns
 * `undefined`. The inputs are not mutated.
 *
 * @returns A new array of the shared prefix, or `undefined` when either side is not an array.
 * @throws {@link TypeError} When `equals` is present and is not a function.
 */
export function getLongestCommonPrefix<Item>(
    params: GetLongestCommonPrefixParamsType<Item>,
): Item[] | undefined;
export function getLongestCommonPrefix(input: unknown): unknown[] | undefined;
export function getLongestCommonPrefix(input: unknown): unknown[] | undefined {
    const params = readParams<GetLongestCommonPrefixParamsType<unknown>>(input);
    if (params === undefined) return undefined;
    const first = readArray(params.first);
    const second = readArray(params.second);
    if (first === undefined || second === undefined) return undefined;
    return commonPrefix({
        first,
        second,
        equals: resolveEquals(params.equals as EqualsType<unknown> | undefined),
    });
}
