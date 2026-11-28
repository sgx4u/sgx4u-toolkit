import type { CycleItemsParamsType } from "./cycle-items.type.js";
import { readItem } from "../utils/array.util.js";
import { assertNonNegativeInteger } from "../utils/number.util.js";
import { readArray, readParams } from "../utils/params.util.js";

/**
 * Takes `count` items, wrapping to the start.
 *
 * An empty array returns `[]` for any valid `count`, including a count
 * greater than `0`. `count` is checked when the argument is a params
 * object, before `array` is read. A non-array `array` returns `undefined`.
 * A non-object argument returns `undefined`. The input is not mutated.
 *
 * @throws {@link TypeError} When `count` is not a number.
 * @throws {@link RangeError} When `count` is negative, fractional, or not finite.
 */
export function cycleItems<Item>(
    params: CycleItemsParamsType<Item>,
): Item[] | undefined;
export function cycleItems(
    params:
        null | undefined | string | number | boolean | bigint | symbol | object,
): undefined;
export function cycleItems(params: unknown): unknown[] | undefined {
    const resolved = readParams<CycleItemsParamsType<unknown>>(params);
    if (resolved === undefined) return undefined;
    const count = assertNonNegativeInteger({
        name: "count",
        value: resolved.count,
    });
    const array = readArray(resolved.array);
    if (array === undefined) return undefined;
    return takeCycled({ array, count });
}

/**
 * @returns A new dense array. An empty source yields `[]`.
 */
function takeCycled({
    array,
    count,
}: {
    array: readonly unknown[];
    count: number;
}): unknown[] {
    if (array.length === 0 || count === 0) return [];
    const result: unknown[] = [];
    for (let index = 0; index < count; index += 1) {
        result.push(readItem({ array, index: index % array.length }));
    }
    return result;
}
