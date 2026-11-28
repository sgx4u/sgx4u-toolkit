import type { DropLastParamsType } from "./drop-last.type.js";
import { readItem } from "../utils/array.util.js";
import { assertNonNegativeInteger } from "../utils/number.util.js";
import { readArray, readParams } from "../utils/params.util.js";

/**
 * Returns the items before the last `count` items.
 *
 * Skipping more items than the array holds returns a new empty array.
 * `count` of `0` returns a copy of every item. The result is a new dense
 * array, so a hole becomes `undefined`. The input is not mutated. A
 * non-array `array` returns `undefined`. A non-object argument returns
 * `undefined`. When the argument is a params object, `count` is checked
 * before `array`.
 *
 * @throws {@link TypeError} When `count` is not a number.
 * @throws {@link RangeError} When `count` is negative, fractional, or not finite.
 */
export function dropLast<Item>(
    params: DropLastParamsType<Item>,
): Item[] | undefined;
export function dropLast(
    params:
        null | undefined | string | number | boolean | bigint | symbol | object,
): undefined;
export function dropLast(params: unknown): unknown[] | undefined {
    const parsed = readParams<DropLastParamsType<unknown>>(params);
    if (parsed === undefined) return undefined;
    const count = assertNonNegativeInteger({
        name: "count",
        value: parsed.count,
    });
    const array = readArray(parsed.array);
    if (array === undefined) return undefined;
    return copyRange({
        array,
        start: 0,
        end: Math.max(0, array.length - count),
    });
}

/**
 * Copies items from `start` inclusive to `end` exclusive.
 *
 * @param array - The source array. It is not mutated.
 * @returns A new dense array.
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
