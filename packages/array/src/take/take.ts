import type { TakeArgumentsType } from "./take.type.js";
import { readItem } from "../utils/array.util.js";
import { assertNonNegativeInteger } from "../utils/number.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

/**
 * Returns the first `count` items, or fewer when the array is shorter.
 *
 * `count` of `0` returns a new empty array. The result is a new dense
 * array, so a hole becomes `undefined`. The input is not mutated. A
 * non-array `array` returns `undefined`. A non-object argument returns
 * `undefined`. When the argument is an arguments object, `count` is checked
 * before `array`.
 *
 * @throws {@link TypeError} When `count` is not a number.
 * @throws {@link RangeError} When `count` is negative, fractional, or not finite.
 */
export function take<Item>(
    takeArguments: TakeArgumentsType<Item>,
): Item[] | undefined;
export function take(
    takeArguments:
        null | undefined | string | number | boolean | bigint | symbol | object,
): undefined;
export function take(takeArguments: unknown): unknown[] | undefined {
    const parsed =
        readArgumentRecord<TakeArgumentsType<unknown>>(takeArguments);
    if (parsed === undefined) return undefined;

    const count = assertNonNegativeInteger({
        functionName: "take",
        name: "count",
        value: parsed.count,
    });
    const array = readArray(parsed.array);
    if (array === undefined) return undefined;

    return copyRange({ array, start: 0, end: Math.min(count, array.length) });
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
