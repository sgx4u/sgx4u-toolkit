import type { UpdateAtArgumentsType } from "./update-at.type.js";
import { copyArray, resolveIndex } from "../utils/array.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

/**
 * Replaces the item at an index and returns a new array.
 *
 * `updater` is either the next item or a function `(item, index) => item`.
 * A function is always called, so a function value cannot be stored with
 * this function. An index that is not an integer, or that falls outside the
 * array, returns `undefined`. The input is not mutated.
 *
 * @returns The new array, or `undefined` when `array` is not an array or the index is out of range.
 */
export function updateAt<Item>(
    updateAtArguments: UpdateAtArgumentsType<Item>,
): Item[] | undefined {
    const resolved =
        readArgumentRecord<UpdateAtArgumentsType<Item>>(updateAtArguments);
    if (resolved === undefined) return undefined;

    const array = readArray<Item>(resolved.array);
    if (array === undefined) return undefined;

    const index = resolveIndex({ index: resolved.index, length: array.length });
    if (index === undefined) return undefined;

    const copy = copyArray(array);
    copy[index] = nextItem({
        item: copy[index] as Item,
        index,
        updater: resolved.updater,
    });
    return copy;
}

/** Reads the next item from a value or from an updater function. */
function nextItem<Item>({
    item,
    index,
    updater,
}: {
    item: Item;
    index: number;
    updater: Item | ((item: Item, index: number) => Item);
}): Item {
    if (typeof updater === "function") {
        const update = updater as (current: Item, itemIndex: number) => Item;
        return update(item, index);
    }

    return updater;
}
