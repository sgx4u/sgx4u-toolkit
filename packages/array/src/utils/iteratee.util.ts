import type { IterateeType, PredicateType } from "../types/iteratee.type.js";
import { typeError } from "./errors.util.js";

/**
 * Throws when `value` is not a property key or a function.
 *
 * @throws {@link TypeError} When `value` is not an iteratee.
 */
export function assertIteratee({
    functionName,
    name,
    value,
}: {
    functionName: string;
    name: string;
    value: unknown;
}): void {
    if (!isIterateeValue(value)) {
        throw typeError({
            functionName: functionName,
            name,
            requirement: "a property key or a function",
            received: value,
        });
    }
}

/**
 * Turns a property key or function into a function of an item.
 *
 * A key reads that property. `null` and `undefined` items produce
 * `undefined` instead of throwing. The function form is returned unchanged.
 */
export function resolveIteratee<Item, Result>(
    by: IterateeType<Item, Result>,
): (item: Item, index: number, array: readonly Item[]) => Result {
    if (typeof by === "function") return by;

    return (item: Item): Result => {
        if (item === null || item === undefined) return undefined as Result;

        return (item as Record<PropertyKey, Result>)[by] as Result;
    };
}

/**
 * Reads a predicate after checking that it is a function.
 *
 * @throws {@link TypeError} When `predicate` is not a function.
 */
export function assertPredicate<Item>({
    functionName,
    name,
    predicate,
}: {
    functionName: string;
    name: string;
    predicate: unknown;
}): PredicateType<Item> {
    assertFunction({ functionName: functionName, name, value: predicate });
    return predicate as PredicateType<Item>;
}

/** Whether `value` is a property key or a function. */
export function isIterateeValue(
    value: unknown,
): value is IterateeType<unknown> {
    return typeof value === "function" || isPropertyKey(value);
}

/**
 * Throws when `value` is not a function.
 *
 * @throws {@link TypeError} When `value` is not a function.
 */
export function assertFunction({
    functionName,
    name,
    value,
}: {
    functionName: string;
    name: string;
    value: unknown;
}): void {
    if (typeof value !== "function") {
        throw typeError({
            functionName: functionName,
            name,
            requirement: "a function",
            received: value,
        });
    }
}

/**
 * Whether `value` can be used as a property key.
 *
 * @returns `true` for a string, number, or symbol.
 */
export function isPropertyKey(value: unknown): value is PropertyKey {
    const valueType = typeof value;
    return (
        valueType === "string" ||
        valueType === "number" ||
        valueType === "symbol"
    );
}
