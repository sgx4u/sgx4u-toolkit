import type { GetProductParamsType } from "./get-product.type.js";
import { assertIteratee } from "../utils/iteratee.util.js";
import { readFiniteNumbers } from "../utils/numbers.util.js";
import { readArray, readParams } from "../utils/params.util.js";

/**
 * Returns the product of the numbers in the array.
 *
 * An empty array returns `1`. A value that is not a params object, or whose
 * `array` is not an array, returns `undefined`.
 *
 * @returns The product, `1` for an empty array, or `undefined` when `array` is not an array.
 * @throws {@link TypeError} When `by` is set and is not an iteratee, or when an item or `by` result is not a finite number.
 */
export function getProduct<Item>(
    params: GetProductParamsType<Item>,
): number | undefined;
export function getProduct(input: unknown): number | undefined;
export function getProduct(input: unknown): number | undefined {
    const params = readParams<GetProductParamsType<unknown>>(input);
    if (params === undefined) return undefined;
    const array = readArray(params.array);
    if (array === undefined) return undefined;
    if (params.by !== undefined) {
        assertIteratee({ name: "by", value: params.by });
    }
    const samples = readFiniteNumbers({ array, by: params.by });
    let product = 1;
    for (const sample of samples) {
        product *= sample.value;
    }
    return product;
}
