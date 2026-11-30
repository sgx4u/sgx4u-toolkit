import type { IterateeType } from "../types/iteratee.type.js";
import type { UniqueKeepType } from "../get-unique-items/get-unique-items.type.js";
import type { GetUniqueItemsByArgumentsType } from "./get-unique-items-by.type.js";
import { assertChoice } from "../utils/errors.util.js";
import { assertIteratee, resolveIteratee } from "../utils/iteratee.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

const keepNames = ["first", "last"] as const;

/**
 * Drops items whose `by` result was already seen.
 *
 * Comparison is SameValueZero on the key, including when `equals` would
 * have been used by {@link getUniqueItems}. `NaN` matches `NaN`, and `-0`
 * matches `0`. Objects match by reference. `keep` defaults to `"first"`.
 * `"last"` keeps the later item, in the order those later items appear.
 * The stored value is the original item, not the key.
 *
 * @returns The kept items, or `undefined` when `array` is not an array.
 * @throws {@link TypeError} When `by` is not a property key or a function.
 * @throws {@link RangeError} When `keep` is not `"first"` or `"last"`.
 */
export function getUniqueItemsBy<Item>(
    getUniqueItemsByArguments: GetUniqueItemsByArgumentsType<Item>,
): Item[] | undefined;
export function getUniqueItemsBy(
    getUniqueItemsByArguments: unknown,
): unknown[] | undefined;
export function getUniqueItemsBy(
    getUniqueItemsByArguments: unknown,
): unknown[] | undefined {
    const resolved = readArgumentRecord<GetUniqueItemsByArgumentsType<unknown>>(
        getUniqueItemsByArguments,
    );
    if (resolved === undefined) return undefined;

    assertIteratee({
        functionName: "getUniqueItemsBy",
        name: "by",
        value: resolved.by,
    });
    assertChoice({
        functionName: "getUniqueItemsBy",
        name: "keep",
        value: resolved.keep,
        choices: keepNames,
    });
    const array = readArray<unknown>(resolved.array);
    if (array === undefined) return undefined;

    const read = resolveIteratee(resolved.by as IterateeType<unknown>);
    const keep: UniqueKeepType = resolved.keep ?? "first";
    return uniqueByKey({ array, read, keep });
}

/**
 * Keeps the first or last item for each key.
 *
 * @returns A new array of kept items.
 */
function uniqueByKey<Item>({
    array,
    read,
    keep,
}: {
    array: readonly Item[];
    read: (item: Item, index: number, array: readonly Item[]) => unknown;
    keep: UniqueKeepType;
}): Item[] {
    const keys = readKeys({ array, read });
    if (keep === "first") return keepFirst({ array, keys });

    return keepLast({ array, keys });
}

/** Reads each key once. */
function readKeys<Item>({
    array,
    read,
}: {
    array: readonly Item[];
    read: (item: Item, index: number, array: readonly Item[]) => unknown;
}): unknown[] {
    const keys: unknown[] = [];
    for (let index = 0; index < array.length; index += 1) {
        keys.push(read(array[index] as Item, index, array));
    }

    return keys;
}

/**
 * @param keys - Keys aligned with `array`.
 */
function keepFirst<Item>({
    array,
    keys,
}: {
    array: readonly Item[];
    keys: readonly unknown[];
}): Item[] {
    const seen = new Set<unknown>();
    const result: Item[] = [];
    for (let index = 0; index < array.length; index += 1) {
        const key = keys[index] as unknown;
        if (seen.has(key)) {
            continue;
        }

        seen.add(key);
        result.push(array[index] as Item);
    }

    return result;
}

/**
 * @param keys - Keys aligned with `array`.
 */
function keepLast<Item>({
    array,
    keys,
}: {
    array: readonly Item[];
    keys: readonly unknown[];
}): Item[] {
    const lastIndex = new Map<unknown, number>();
    for (let index = 0; index < keys.length; index += 1) {
        lastIndex.set(keys[index] as unknown, index);
    }

    const result: Item[] = [];
    for (let index = 0; index < array.length; index += 1) {
        if (lastIndex.get(keys[index] as unknown) === index) {
            result.push(array[index] as Item);
        }
    }

    return result;
}
