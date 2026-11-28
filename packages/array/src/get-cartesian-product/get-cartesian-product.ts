import type { GetCartesianProductArgumentsType } from "./get-cartesian-product.type.js";
import {
    readArrayList,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

/**
 * Returns every tuple from the cartesian product of the arrays.
 *
 * The last array varies fastest. An empty list of arrays returns `[]`.
 * If any input array is empty, the result is `[]`. A non-array slot, or a
 * list that is not an array, returns `undefined`. Each tuple is a new array.
 * The inputs are not mutated.
 */
export function getCartesianProduct<Item>(
    getCartesianProductArguments: GetCartesianProductArgumentsType<Item>,
): Item[][] | undefined;
export function getCartesianProduct(input: unknown): unknown[][] | undefined;
export function getCartesianProduct(input: unknown): unknown[][] | undefined {
    const getCartesianProductArguments =
        readArgumentRecord<GetCartesianProductArgumentsType<unknown>>(input);
    if (getCartesianProductArguments === undefined) return undefined;

    const arrays = readArrayList(getCartesianProductArguments.arrays);
    if (arrays === undefined) return undefined;

    return cartesian(arrays);
}

function cartesian(arrays: readonly (readonly unknown[])[]): unknown[][] {
    if (arrays.length === 0) return [];

    for (const array of arrays) {
        if (array.length === 0) return [];
    }

    let tuples: unknown[][] = [[]];
    for (const array of arrays) {
        const next: unknown[][] = [];
        for (const tuple of tuples) {
            for (let index = 0; index < array.length; index += 1) {
                const expanded = tuple.slice();
                expanded.push(array[index] as unknown);
                next.push(expanded);
            }
        }
        tuples = next;
    }

    return tuples;
}
