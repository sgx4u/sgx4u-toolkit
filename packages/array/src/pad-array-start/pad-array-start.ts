import type { PadArrayStartArgumentsType } from "./pad-array-start.type.js";
import { copyArray } from "../utils/array.util.js";
import { assertNonNegativeInteger } from "../utils/number.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

/**
 * Pads the start of a copy until it reaches `length`.
 *
 * A source that is already at least `length` returns a shallow copy.
 * A present `length` is checked before the source array is read. The
 * input is not mutated. Each pad slot stores the same `value` reference.
 *
 * @returns The padded array, or `undefined` when `array` is not an array.
 * @throws {@link TypeError} When `length` is present and is not a number, or when a real array omits `length`.
 * @throws {@link RangeError} When `length` is not a finite integer greater than or equal to 0.
 */
export function padArrayStart<Item>(
    padArrayStartArguments: PadArrayStartArgumentsType<Item>,
): Item[] | undefined {
    const resolved = readArgumentRecord<PadArrayStartArgumentsType<Item>>(
        padArrayStartArguments,
    );
    if (resolved === undefined) return undefined;

    const length = assertNonNegativeInteger({
        functionName: "padArrayStart",
        name: "length",
        value: resolved.length,
    });
    const array = readArray<Item>(resolved.array);
    if (array === undefined) return undefined;

    return padStart({ array, length, value: resolved.value });
}

/**
 * Pads `array` on the left, or copies it when it is already long enough.
 *
 * @returns The new array.
 */
function padStart<Item>({
    array,
    length,
    value,
}: {
    array: readonly Item[];
    length: number;
    value: Item;
}): Item[] {
    if (array.length >= length) return copyArray(array);

    const padding = new Array<Item>(length - array.length).fill(value);
    return padding.concat(copyArray(array));
}
