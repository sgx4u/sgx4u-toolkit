import type { EqualsType } from "../types/equals.type.js";
import type { CountOccurrencesArgumentsType } from "./count-occurrences.type.js";
import { resolveEquals } from "../utils/equality.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

/**
 * Counts items equal to `value`.
 *
 * The default comparison is SameValueZero, so `NaN` equals `NaN` and `-0`
 * equals `0`. A custom `equals` replaces that. The input is not mutated.
 * Holes are read as `undefined`.
 *
 * @returns The count, or `undefined` when `array` is not an array.
 * @throws {@link TypeError} When `equals` is present and is not a function.
 */
export function countOccurrences<Item>(
    countOccurrencesArguments: CountOccurrencesArgumentsType<Item>,
): number | undefined;
export function countOccurrences(
    countOccurrencesArguments: unknown,
): number | undefined;
export function countOccurrences(
    countOccurrencesArguments: unknown,
): number | undefined {
    const resolved = readArgumentRecord<CountOccurrencesArgumentsType<unknown>>(
        countOccurrencesArguments,
    );
    if (resolved === undefined) return undefined;

    const equals = resolveEquals(
        resolved.equals as EqualsType<unknown> | undefined,
        "countOccurrences",
    );
    const array = readArray<unknown>(resolved.array);
    if (array === undefined) return undefined;

    return countMatches({ array, value: resolved.value, equals });
}

/** Counts items that match `value`. */
function countMatches<Item>({
    array,
    value,
    equals,
}: {
    array: readonly Item[];
    value: Item;
    equals: EqualsType<Item>;
}): number {
    let count = 0;
    for (let index = 0; index < array.length; index += 1) {
        if (equals({ left: array[index] as Item, right: value })) {
            count += 1;
        }
    }

    return count;
}
