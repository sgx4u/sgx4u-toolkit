import type { GetLastParamsType } from "./get-last.type.js";
import { readItem } from "../utils/array.util.js";
import { readArray, readArrayParams } from "../utils/params.util.js";

/**
 * Returns the last item of an array.
 *
 * A bare array and `{ array, defaultValue }` are both accepted. The array
 * is not mutated. An empty array returns `defaultValue` when that property
 * is present, including `0` and `false`. When the property is absent, an
 * empty array returns `undefined`. A hole in the last position is
 * `undefined` and does not fall through to `defaultValue`. A non-array
 * returns `undefined`.
 */
export function getLast<Item>(array: readonly Item[]): Item | undefined;
/**
 * @returns The last item, or `defaultValue` when `array` is empty.
 */
export function getLast<Item, DefaultValue>(
    params: GetLastParamsType<Item, DefaultValue> & {
        defaultValue: DefaultValue;
    },
): Item | DefaultValue;
/**
 * @returns The last item, or `undefined` when `array` is empty.
 */
export function getLast<Item>(
    params: GetLastParamsType<Item>,
): Item | undefined;
export function getLast(
    input:
        null | undefined | string | number | boolean | bigint | symbol | object,
): undefined;
export function getLast(input: unknown): unknown {
    const params = readArrayParams<GetLastParamsType<unknown>>(input);
    if (params === undefined) return undefined;
    const array = readArray(params.array);
    if (array === undefined) return undefined;
    if (array.length === 0) {
        if ("defaultValue" in params) return params.defaultValue;
        return undefined;
    }
    return readItem({ array, index: array.length - 1 });
}
