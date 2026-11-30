import type { SortKeyType } from "../types/sort.type.js";
import type { SortByArgumentsType } from "../sort-by/sort-by.type.js";
import type { SortNaturalArgumentsType } from "./sort-natural.type.js";
import { sortBy } from "../sort-by/sort-by.js";
import { readArgumentRecord } from "../utils/argument-record.util.js";

/**
 * Sorts a copy with numeric natural order.
 *
 * Strings are compared with a collator whose `numeric` option is `true`,
 * so `"item2"` comes before `"item10"`. Real numbers still compare as
 * numbers. `direction` defaults to `"ascending"`. `nulls` defaults to
 * `"last"` and does not flip when the direction is descending. The sort is
 * stable. A function `by` is called once per item, with the item, its
 * original index, and the source array.
 *
 * @returns The sorted copy, or `undefined` when `array` is not an array.
 * @throws {@link TypeError} When `by` is present and is not an iteratee, or `locale` has the wrong type.
 * @throws {@link RangeError} When `direction`, `nulls`, `sensitivity`, or `locale` is not an allowed value.
 */
export function sortNatural<Item>(
    sortNaturalArguments: SortNaturalArgumentsType<Item>,
): Item[] | undefined;
export function sortNatural(
    sortNaturalArguments: unknown,
): unknown[] | undefined;
export function sortNatural(
    sortNaturalArguments: unknown,
): unknown[] | undefined {
    const resolved =
        readArgumentRecord<SortNaturalArgumentsType<unknown>>(
            sortNaturalArguments,
        );
    if (resolved === undefined) return undefined;

    const by =
        resolved.by === undefined
            ? (item: unknown) => item
            : (resolved.by as SortKeyType<unknown>);
    const forwarded: SortByArgumentsType<unknown> = {
        array: resolved.array as readonly unknown[],
        keys: [by],
        numeric: true,
    };
    if (resolved.direction !== undefined) {
        forwarded.direction = resolved.direction;
    }

    if (resolved.locale !== undefined) {
        forwarded.locale = resolved.locale;
    }

    if (resolved.nulls !== undefined) {
        forwarded.nulls = resolved.nulls;
    }

    if (resolved.sensitivity !== undefined) {
        forwarded.sensitivity = resolved.sensitivity;
    }

    return sortBy(forwarded);
}
