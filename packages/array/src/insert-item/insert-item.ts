import type { InsertItemArgumentsType } from "./insert-item.type.js";
import { copyArray, resolveInsertIndex } from "../utils/array.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

/**
 * Inserts one item at an index and returns a new array.
 *
 * A negative index counts from the end. An index equal to the length
 * appends. An index that is not an integer, or that falls outside
 * `0..length`, returns `undefined`. The input is not mutated. Holes in
 * the source become `undefined` elements.
 *
 * @returns The new array, or `undefined` when `array` is not an array or the index is out of range.
 */
export function insertItem<Item>(
    insertItemArguments: InsertItemArgumentsType<Item>,
): Item[] | undefined {
    const resolved =
        readArgumentRecord<InsertItemArgumentsType<Item>>(insertItemArguments);
    if (resolved === undefined) return undefined;

    const array = readArray<Item>(resolved.array);
    if (array === undefined) return undefined;

    const index = resolveInsertIndex({
        index: resolved.index,
        length: array.length,
    });
    if (index === undefined) return undefined;

    const copy = copyArray(array);
    copy.splice(index, 0, resolved.item);
    return copy;
}
