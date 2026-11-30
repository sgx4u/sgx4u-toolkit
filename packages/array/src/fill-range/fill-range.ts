import type { FillRangeArgumentsType } from "./fill-range.type.js";
import { copyArray } from "../utils/array.util.js";
import { assertFiniteNumber } from "../utils/number.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

/**
 * Fills a range of a copy, using the index rules of `Array#fill`.
 *
 * Omitted `start` begins at `0`. Omitted `end` stops at the length.
 * Negative indexes count from the end and are clamped the way `fill`
 * clamps them. A present `start` or `end` that is not a finite number
 * throws before the source array is read. The input is not mutated.
 *
 * @returns The filled array, or `undefined` when `array` is not an array.
 * @throws {@link TypeError} When a present bound is not a number.
 * @throws {@link RangeError} When a present bound is `NaN` or an infinity.
 */
export function fillRange<Item>(
    fillRangeArguments: FillRangeArgumentsType<Item>,
): Item[] | undefined {
    const resolved =
        readArgumentRecord<FillRangeArgumentsType<Item>>(fillRangeArguments);
    if (resolved === undefined) return undefined;

    const start = readBound({ name: "start", bound: resolved.start });
    const end = readBound({ name: "end", bound: resolved.end });
    const array = readArray<Item>(resolved.array);
    if (array === undefined) return undefined;

    return fillCopy({ array, value: resolved.value, start, end });
}

/**
 * Checks a bound only when the caller provided one.
 *
 * @param bound - The candidate bound. Omitted stays omitted.
 * @returns The finite bound, or `undefined` when it was omitted.
 * @throws {@link TypeError} When `bound` is not a number.
 * @throws {@link RangeError} When `bound` is not finite.
 */
function readBound({
    name,
    bound,
}: {
    name: string;
    bound: unknown;
}): number | undefined {
    if (bound === undefined) return undefined;

    return assertFiniteNumber({
        functionName: "fillRange",
        name,
        value: bound,
    });
}

/**
 * Fills a dense copy. Native `fill` applies the index rules.
 *
 * @param start - A finite start, or omitted.
 * @param end - A finite end, or omitted.
 */
function fillCopy<Item>({
    array,
    value,
    start,
    end,
}: {
    array: readonly Item[];
    value: Item;
    start: number | undefined;
    end: number | undefined;
}): Item[] {
    const copy = copyArray(array);
    if (start !== undefined && end !== undefined) {
        copy.fill(value, start, end);
        return copy;
    }

    if (start !== undefined) {
        copy.fill(value, start);
        return copy;
    }

    if (end !== undefined) {
        copy.fill(value, 0, end);
        return copy;
    }

    copy.fill(value);
    return copy;
}
