import type { RepeatItemParamsType } from "./repeat-item.type.js";
import { typeError } from "../utils/errors.util.js";
import { assertNonNegativeInteger } from "../utils/number.util.js";

/**
 * Returns `count` copies of the same item reference.
 *
 * `count` of `0` returns `[]`. Objects are not cloned. This function never
 * returns `undefined`.
 *
 * @throws {@link TypeError} When `count` is not a number, or when the argument is not an object.
 * @throws {@link RangeError} When `count` is negative, fractional, or not finite.
 */
export function repeatItem<Item>(params: RepeatItemParamsType<Item>): Item[];
export function repeatItem(params: unknown): unknown[] {
    if (
        params === null ||
        typeof params !== "object" ||
        Array.isArray(params)
    ) {
        throw typeError({
            name: "count",
            requirement: "a finite integer greater than or equal to 0",
            received: params,
        });
    }
    const resolved = params as RepeatItemParamsType<unknown>;
    const count = assertNonNegativeInteger({
        name: "count",
        value: resolved.count,
    });
    const result: unknown[] = [];
    for (let index = 0; index < count; index += 1) {
        result.push(resolved.item);
    }
    return result;
}
