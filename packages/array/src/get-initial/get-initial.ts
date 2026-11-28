import { readItem } from "../utils/array.util.js";
import { readArray } from "../utils/argument-record.util.js";

/**
 * Returns every item except the last.
 *
 * An empty array and a one-item array both return a new empty array. A
 * non-array returns `undefined`. The result is a new dense array, so a
 * hole becomes `undefined`. The input is not mutated.
 */
export function getInitial<Item>(array: readonly Item[]): Item[] | undefined;
export function getInitial(
    array:
        null | undefined | string | number | boolean | bigint | symbol | object,
): undefined;
export function getInitial(array: unknown): unknown[] | undefined {
    const items = readArray(array);
    if (items === undefined) return undefined;

    return copyRange({ array: items, start: 0, end: items.length - 1 });
}

/**
 * Copies items from `start` inclusive to `end` exclusive.
 *
 * A hole is copied as `undefined`. `end` may be less than `start`; that
 * range is empty.
 *
 * @param array - The source array. It is not mutated.
 * @returns A new array.
 */
function copyRange({
    array,
    start,
    end,
}: {
    array: readonly unknown[];
    start: number;
    end: number;
}): unknown[] {
    const result: unknown[] = [];
    for (let index = start; index < end; index += 1) {
        result.push(readItem({ array, index }));
    }

    return result;
}
