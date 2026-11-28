import type { DiffArraySequenceParamsType } from "./diff-array-sequence.type.js";
import type { ArrayPatchType } from "../types/patch.type.js";
import { resolveEquals } from "../utils/equality.util.js";
import { readArray, readParams } from "../utils/params.util.js";
import { sequencePatch } from "../utils/sequence.util.js";

/**
 * Returns a sequence patch that turns `first` into `second`.
 *
 * The patch is keep, insert, and remove runs from a longest common
 * subsequence. Items in a keep run come from `second`. Either side not
 * being an array returns `undefined`. The inputs are not mutated.
 *
 * @returns The patch, or `undefined` when either side is not an array.
 * @throws {@link TypeError} When `equals` is present and is not a function.
 */
export function diffArraySequence<Item>(
    params: DiffArraySequenceParamsType<Item>,
): ArrayPatchType<Item>[] | undefined;
export function diffArraySequence(
    input: unknown,
): ArrayPatchType<unknown>[] | undefined;
export function diffArraySequence(
    input: unknown,
): ArrayPatchType<unknown>[] | undefined {
    const params = readParams<DiffArraySequenceParamsType<unknown>>(input);
    if (params === undefined) return undefined;
    const first = readArray(params.first);
    const second = readArray(params.second);
    if (first === undefined || second === undefined) return undefined;
    return sequencePatch({
        first,
        second,
        equals: resolveEquals(params.equals),
    });
}
