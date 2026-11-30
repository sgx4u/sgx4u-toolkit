import type { PredicateType } from "../types/iteratee.type.js";
import type { PartitionArgumentsType } from "./partition.type.js";
import { assertPredicate } from "../utils/iteratee.util.js";
import {
    readArray,
    readArgumentRecord,
} from "../utils/argument-record.util.js";

/**
 * Splits an array into items that match a predicate and items that do not.
 *
 * Both buckets keep the original order. The input is not mutated. The
 * predicate receives the item, its index, and the source array. A hole is
 * passed as `undefined`.
 *
 * @returns `[matches, rest]`, or `undefined` when `array` is not an array.
 * @throws {@link TypeError} When `predicate` is not a function.
 */
export function partition<Item>(
    partitionArguments: PartitionArgumentsType<Item>,
): [Item[], Item[]] | undefined;
export function partition(
    partitionArguments: unknown,
): [unknown[], unknown[]] | undefined;
export function partition(
    partitionArguments: unknown,
): [unknown[], unknown[]] | undefined {
    const resolved =
        readArgumentRecord<PartitionArgumentsType<unknown>>(partitionArguments);
    if (resolved === undefined) return undefined;

    const predicate = assertPredicate<unknown>({
        functionName: "partition",
        name: "predicate",
        predicate: resolved.predicate,
    });
    const array = readArray<unknown>(resolved.array);
    if (array === undefined) return undefined;

    return splitByPredicate({ array, predicate });
}

/**
 * Copies matches and the rest into two new arrays.
 *
 * @returns `[matches, rest]` in original order.
 */
function splitByPredicate<Item>({
    array,
    predicate,
}: {
    array: readonly Item[];
    predicate: PredicateType<Item>;
}): [Item[], Item[]] {
    const matches: Item[] = [];
    const rest: Item[] = [];
    for (let index = 0; index < array.length; index += 1) {
        const item = array[index] as Item;
        if (predicate(item, index, array)) {
            matches.push(item);
            continue;
        }

        rest.push(item);
    }

    return [matches, rest];
}
