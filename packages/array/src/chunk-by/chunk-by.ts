import type { IterateeType } from "../types/iteratee.type.js";
import type { ChunkByArgumentsType } from "./chunk-by.type.js";
import { sameValueZero } from "../utils/equality.util.js";
import { assertIteratee, resolveIteratee } from "../utils/iteratee.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

/**
 * Splits an array where the `by` result changes.
 *
 * Consecutive items whose keys match under SameValueZero stay in one group.
 * `NaN` matches `NaN`, and `-0` matches `0`. A later repeat of an earlier
 * key starts a new group. The input is not mutated.
 *
 * @returns The groups, or `undefined` when `array` is not an array.
 * @throws {@link TypeError} When `by` is not a property key or a function.
 */
export function chunkBy<Item>(
    chunkByArguments: ChunkByArgumentsType<Item>,
): Item[][] | undefined;
export function chunkBy(chunkByArguments: unknown): unknown[][] | undefined;
export function chunkBy(chunkByArguments: unknown): unknown[][] | undefined {
    const resolved =
        readArgumentRecord<ChunkByArgumentsType<unknown>>(chunkByArguments);
    if (resolved === undefined) return undefined;

    assertIteratee({ functionName: "chunkBy", name: "by", value: resolved.by });
    const array = readArray<unknown>(resolved.array);
    if (array === undefined) return undefined;

    const read = resolveIteratee(resolved.by as IterateeType<unknown>);
    return groupConsecutive({ array, read });
}

/** Builds a new group each time the key changes. */
function groupConsecutive<Item>({
    array,
    read,
}: {
    array: readonly Item[];
    read: (item: Item, index: number, array: readonly Item[]) => unknown;
}): Item[][] {
    const chunks: Item[][] = [];
    let current: Item[] = [];
    let previousKey: unknown;
    let hasPrevious = false;
    for (let index = 0; index < array.length; index += 1) {
        const item = array[index] as Item;
        const key = read(item, index, array);
        if (!hasPrevious || !sameValueZero({ left: key, right: previousKey })) {
            current = [item];
            chunks.push(current);
            previousKey = key;
            hasPrevious = true;
            continue;
        }

        current.push(item);
    }

    return chunks;
}
