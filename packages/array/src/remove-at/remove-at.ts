import type { RemoveAtArgumentsType } from "./remove-at.type.js";
import {
    copyArray,
    resolveIndex,
    resolveInsertIndex,
} from "../utils/array.util.js";
import { assertNonNegativeInteger } from "../utils/number.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

/**
 * Removes items starting at an index and returns a new array.
 *
 * `count` defaults to `1`. A negative index counts from the end and, when
 * `count` is greater than `0`, must land on an existing element. `count`
 * of `0` is a no-op when the index resolves inside `0..length`, including
 * an index equal to the length. A `count` that extends past the end removes
 * through the end. A present `count` is checked before the source array.
 *
 * @returns The new array, or `undefined` when `array` is not an array or the index is out of range.
 * @throws {@link TypeError} When `count` is present and is not a number.
 * @throws {@link RangeError} When `count` is present and is not a finite integer greater than or equal to 0.
 */
export function removeAt<Item>(
    removeAtArguments: RemoveAtArgumentsType<Item>,
): Item[] | undefined {
    const resolved =
        readArgumentRecord<RemoveAtArgumentsType<Item>>(removeAtArguments);
    if (resolved === undefined) return undefined;
    if (resolved.count !== undefined) {
        assertNonNegativeInteger({
            functionName: "removeAt",
            name: "count",
            value: resolved.count,
        });
    }

    const array = readArray<Item>(resolved.array);
    if (array === undefined) return undefined;

    const count = resolved.count === undefined ? 1 : resolved.count;
    const index =
        count === 0
            ? resolveInsertIndex({
                  index: resolved.index,
                  length: array.length,
              })
            : resolveIndex({ index: resolved.index, length: array.length });
    if (index === undefined) return undefined;

    const copy = copyArray(array);
    copy.splice(index, count);
    return copy;
}
