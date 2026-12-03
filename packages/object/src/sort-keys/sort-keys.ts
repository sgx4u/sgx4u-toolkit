import type {
    KeyCompareType,
    SortKeysArgumentsType,
    SortOrderType,
} from "./sort-keys.type.js";
import { formatExpectedError } from "@sgx4u/internal";
import { assertFunction, readChoice } from "../utils/describe-received.util.js";

import {
    createDictionary,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";

const sortFields = [
    "object",
    "deep",
    "locale",
    "numeric",
    "order",
    "compare",
] as const;

const sortOrderValues = ["ascending", "descending"] as const;

type SortStateType = {
    deep: boolean;
    compare: KeyCompareType;
};

/**
 * Copies a plain object with its keys in sorted order.
 *
 * The default order is `localeCompare` with `{ numeric: true }`, so `"a2"`
 * comes before `"a10"`. Pass `locale` as a string or a list of locale names.
 * `order: "descending"` swaps the compare arguments. A custom `compare`
 * replaces that default. Arrays keep their element order; when `deep` is
 * true, plain objects inside them are sorted. A repeated reference stays
 * shared, and a cycle points at the new container. Dangerous keys are
 * skipped. The input is not mutated. `null` and primitives return `undefined`.
 *
 * @returns The sorted object or a copied array, or `undefined` when `object` is neither.
 * @throws {@link TypeError} When `compare` is present and is not a function.
 * @throws {@link RangeError} When `order` or `locale` is invalid.
 */
export function sortKeys(sortKeysArguments: SortKeysArgumentsType): unknown {
    if (
        !readParameterRecord({
            value: sortKeysArguments,
            requiredKey: "object",
            allowedKeys: sortFields,
        })
    )
        return undefined;
    const state = resolveSortState(sortKeysArguments);
    if (
        !isPlainObjectValue(sortKeysArguments.object) &&
        !Array.isArray(sortKeysArguments.object)
    ) {
        return undefined;
    }

    return sortContainer({
        source: sortKeysArguments.object,
        state,
        clones: new WeakMap(),
    });
}

/**
 * Reads sort options from a recognized parameter object.
 *
 * @throws {@link TypeError} When `compare` is present and is not a function.
 * @throws {@link RangeError} When `order` or `locale` is invalid.
 */
function resolveSortState(
    sortKeysArguments: Record<string, unknown>,
): SortStateType {
    const order = readChoice({
        functionName: "sortKeys",
        value: sortKeysArguments.order,
        name: "order",
        allowed: sortOrderValues,
        fallback: "ascending",
    });
    const compare = readCompare({ sortKeysArguments, order });

    return {
        compare,
        deep: sortKeysArguments.deep !== false,
    };
}

/**
 * Sorts one plain object or copies one array.
 *
 * @param clones - Containers already sorted during this call.
 */
function sortContainer({
    source,
    state,
    clones,
}: {
    source: object;
    state: SortStateType;
    clones: WeakMap<object, object>;
}): object {
    const cached = clones.get(source);
    if (cached !== undefined) return cached;
    if (Array.isArray(source)) return sortArray({ source, state, clones });

    return sortObject({
        source: source as Record<string, unknown>,
        state,
        clones,
    });
}

/**
 * Builds the compare function, including the direction.
 *
 * @param order - The validated direction.
 * @returns A compare function whose negative result puts the first argument first.
 * @throws {@link TypeError} When `compare` is present and is not a function.
 * @throws {@link RangeError} When `locale` is present and is not a string or a list of strings.
 */
function readCompare({
    sortKeysArguments,
    order,
}: {
    sortKeysArguments: Record<string, unknown>;
    order: SortOrderType;
}): KeyCompareType {
    const base = Object.hasOwn(sortKeysArguments, "compare")
        ? assertedCompare(sortKeysArguments.compare)
        : defaultCompare({
              locale: readLocale(sortKeysArguments.locale),
              numeric: sortKeysArguments.numeric !== false,
          });
    if (order === "descending") {
        return (left: string, right: string) => base(right, left);
    }

    return base;
}

/**
 * Copies an array without reordering elements.
 *
 * @param clones - Containers already sorted during this call.
 * @returns A new array of the same length. Holes stay holes.
 */
function sortArray({
    source,
    state,
    clones,
}: {
    source: readonly unknown[];
    state: SortStateType;
    clones: WeakMap<object, object>;
}): unknown[] {
    const copy: unknown[] = [];
    clones.set(source, copy);
    copy.length = source.length;
    for (let index = 0; index < source.length; index += 1) {
        if (!Object.hasOwn(source, index)) {
            continue;
        }
        copy[index] = sortChild({ value: source[index], state, clones });
    }

    return copy;
}

/**
 * Copies a plain object with sorted keys.
 *
 * @param clones - Containers already sorted during this call.
 * @returns A new dictionary. A null-prototype source stays null-prototype.
 */
function sortObject({
    source,
    state,
    clones,
}: {
    source: Record<string, unknown>;
    state: SortStateType;
    clones: WeakMap<object, object>;
}): Record<string, unknown> {
    const result = createDictionary(source);
    clones.set(source, result);

    const keys = Object.keys(source).sort(state.compare);
    for (const key of keys) {
        writeOwnProperty({
            functionName: "sortKeys",
            target: result,
            key,
            value: sortChild({ value: source[key], state, clones }),
            prototypeKeys: "skip",
        });
    }

    return result;
}

/**
 * Checks that a provided compare callback is a function.
 *
 * @throws {@link TypeError} When `value` is not a function.
 */
function assertedCompare(value: unknown): KeyCompareType {
    assertFunction({ functionName: "sortKeys", value, name: "compare" });
    return value as KeyCompareType;
}

/**
 * The default string ordering.
 *
 * @param locale - Locales for `localeCompare`, or `undefined` for the runtime locale.
 */
function defaultCompare({
    locale,
    numeric,
}: {
    locale: string | readonly string[] | undefined;
    numeric: boolean;
}): KeyCompareType {
    return (left: string, right: string) =>
        compareLocale({ left, right, locale, numeric });
}

/**
 * Reads `locale`.
 *
 * @returns A string, a list of strings, or `undefined` when the option is omitted.
 * @throws {@link RangeError} When `value` is present and is not a string or a list of strings.
 */
function readLocale(value: unknown): string | readonly string[] | undefined {
    if (value === undefined) return undefined;
    if (typeof value === "string") return value;
    if (
        Array.isArray(value) &&
        value.every((item) => typeof item === "string")
    ) {
        return value as readonly string[];
    }

    throw new RangeError(
        formatExpectedError(
            "sortKeys",
            "locale",
            "a string or an array of strings",
            value,
        ),
    );
}

/**
 * Sorts `value` when it is a nested container and `deep` is true.
 *
 * @param clones - Containers already sorted during this call.
 */
function sortChild({
    value,
    state,
    clones,
}: {
    value: unknown;
    state: SortStateType;
    clones: WeakMap<object, object>;
}): unknown {
    if (!state.deep) return value;
    if (isPlainObjectValue(value) || Array.isArray(value)) {
        return sortContainer({ source: value, state, clones });
    }

    return value;
}

/**
 * Compares two keys with `localeCompare`.
 *
 * @param locale - Locales for `localeCompare`, or `undefined` for the runtime locale.
 * @returns A negative number, zero, or a positive number.
 */
function compareLocale({
    left,
    right,
    locale,
    numeric,
}: {
    left: string;
    right: string;
    locale: string | readonly string[] | undefined;
    numeric: boolean;
}): number {
    if (locale === undefined) {
        return left.localeCompare(right, undefined, { numeric });
    }

    if (typeof locale === "string") {
        return left.localeCompare(right, locale, { numeric });
    }

    return left.localeCompare(right, [...locale], { numeric });
}
