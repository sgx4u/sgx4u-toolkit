import type { SwapItemsArgumentsType } from "./swap-items.type.js";
import { copyArray, resolveIndex } from "../utils/array.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

/**
 * Swaps the items at two indexes and returns a new array.
 *
 * Negative indexes count from the end. The same index returns a shallow
 * copy. An index that is not an integer, or that falls outside the array,
 * returns `undefined`. The input is not mutated.
 *
 * @returns The new array, or `undefined` when `array` is not an array or either index is out of range.
 */
export function swapItems<Item>(
    swapItemsArguments: SwapItemsArgumentsType<Item>,
): Item[] | undefined {
    const resolved =
        readArgumentRecord<SwapItemsArgumentsType<Item>>(swapItemsArguments);
    if (resolved === undefined) return undefined;

    const array = readArray<Item>(resolved.array);
    if (array === undefined) return undefined;

    const firstIndex = resolveIndex({
        index: resolved.first,
        length: array.length,
    });
    const secondIndex = resolveIndex({
        index: resolved.second,
        length: array.length,
    });
    if (firstIndex === undefined || secondIndex === undefined) return undefined;

    const copy = copyArray(array);
    if (firstIndex === secondIndex) return copy;

    const firstItem = copy[firstIndex] as Item;
    copy[firstIndex] = copy[secondIndex] as Item;
    copy[secondIndex] = firstItem;
    return copy;
}
