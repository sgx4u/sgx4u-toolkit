import type { ChunkArgumentsType } from "./chunk.type.js";
import { assertPositiveInteger } from "../utils/number.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

/**
 * Splits an array into consecutive groups of `size` items.
 *
 * The last group holds the remainder when the length is not a multiple of
 * `size`. The input is not mutated. Each group is a new array, and holes
 * are copied as `undefined`.
 *
 * @returns The groups, or `undefined` when `array` is not an array.
 * @throws {@link TypeError} When `size` is not a number.
 * @throws {@link RangeError} When `size` is not a positive finite integer.
 */
export function chunk<Item>(
    chunkArguments: ChunkArgumentsType<Item>,
): Item[][] | undefined;
export function chunk(chunkArguments: unknown): unknown[][] | undefined;
export function chunk(chunkArguments: unknown): unknown[][] | undefined {
    const resolved =
        readArgumentRecord<ChunkArgumentsType<unknown>>(chunkArguments);
    if (resolved === undefined) return undefined;

    const size = assertPositiveInteger({
        functionName: "chunk",
        name: "size",
        value: resolved.size,
    });
    const array = readArray<unknown>(resolved.array);
    if (array === undefined) return undefined;

    return splitChunks({ array, size });
}

/**
 * Copies `array` into consecutive groups.
 *
 * @param size - A positive group length.
 */
function splitChunks<Item>({
    array,
    size,
}: {
    array: readonly Item[];
    size: number;
}): Item[][] {
    const chunks: Item[][] = [];
    for (let index = 0; index < array.length; index += size) {
        const end = Math.min(index + size, array.length);
        const group: Item[] = [];
        for (let itemIndex = index; itemIndex < end; itemIndex += 1) {
            group.push(array[itemIndex] as Item);
        }

        chunks.push(group);
    }

    return chunks;
}
