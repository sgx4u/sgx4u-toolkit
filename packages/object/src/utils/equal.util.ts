import type { PathSegmentType } from "../types/path.type.js";
import {
    isArrayBufferValue,
    isDataViewValue,
    isDateValue,
    isErrorValue,
    isMapValue,
    isObjectLikeValue,
    isRegExpValue,
    isSetValue,
    isTypedArrayValue,
    isURLSearchParamsValue,
    isURLValue,
    isWeakMapValue,
    isWeakSetValue,
    valueTag,
} from "./value-kind.util.js";

/** Options for a deep comparison. */
export type EqualOptionsType = {
    /** Compare symbol keys when true. */
    includeSymbols: boolean;
    /** Compare non-enumerable string keys when true. */
    includeNonEnumerable: boolean;
};

/** Details passed to an equality comparator. */
export type EqualVisitType = {
    /** The first value at this step. */
    first: unknown;
    /** The second value at this step. */
    second: unknown;
    /** The key or index being compared. Omitted at the root. */
    key?: PropertyKey;
    /** The path from the root. */
    path: PathSegmentType[];
};

/**
 * Deep equality.
 *
 * Property order does not matter. Array order does. Cycles are compared by
 * pairing each object once, so a cycle does not loop. The function does not
 * throw.
 */
export function valuesAreEqual({
    first,
    second,
    options,
}: {
    first: unknown;
    second: unknown;
    options: EqualOptionsType;
}): boolean {
    return equalNode({ first, second, options, seen: new WeakMap(), path: [] });
}

/**
 * Shallow equality.
 *
 * Primitives use SameValueZero. Objects must share a tag. One level of own
 * enumerable keys is compared, and nested objects are compared by reference.
 * Dates compare by time value. Regular expressions compare by source and flags.
 * Array buffers, typed arrays, and data views compare by bytes. URLs compare
 * by href. Maps and sets compare their entries by SameValueZero. Boxed
 * primitives compare the wrapped value before their own keys.
 */
export function valuesAreShallowEqual({
    first,
    second,
    includeSymbols,
}: {
    first: unknown;
    second: unknown;
    includeSymbols: boolean;
}): boolean {
    if (sameValueZero({ first, second })) return true;
    if (!isObjectLikeValue(first) || !isObjectLikeValue(second)) return false;
    if (valueTag(first) !== valueTag(second)) return false;
    if (isDateValue(first) && isDateValue(second)) {
        return sameValueZero({
            first: first.getTime(),
            second: second.getTime(),
        });
    }

    if (isRegExpValue(first) && isRegExpValue(second)) {
        return first.source === second.source && first.flags === second.flags;
    }

    if (isArrayBufferValue(first) && isArrayBufferValue(second)) {
        return bytesEqual({
            first: new Uint8Array(first),
            second: new Uint8Array(second),
        });
    }

    if (isTypedArrayValue(first) && isTypedArrayValue(second)) {
        return bytesEqual({
            first: viewBytes(first),
            second: viewBytes(second),
        });
    }

    if (isMapValue(first) && isMapValue(second)) {
        return shallowEntriesEqual({ first: [...first], second: [...second] });
    }

    if (isSetValue(first) && isSetValue(second)) {
        return shallowEntriesEqual({
            first: [...first].map((entry) => [entry, true]),
            second: [...second].map((entry) => [entry, true]),
        });
    }

    if (isDataViewValue(first) && isDataViewValue(second)) {
        return bytesEqual({
            first: viewBytes(first),
            second: viewBytes(second),
        });
    }

    if (isURLValue(first) && isURLValue(second)) {
        return first.href === second.href;
    }

    if (isURLSearchParamsValue(first) && isURLSearchParamsValue(second)) {
        return first.toString() === second.toString();
    }

    if (!boxedPrimitivesMatch({ first, second })) return false;

    return keysMatch({
        first,
        second,
        options: { includeNonEnumerable: false, includeSymbols },
        valuesMatch: (left, right) =>
            sameValueZero({ first: left, second: right }),
    });
}

/**
 * Deep equality with a comparator.
 *
 * A boolean from `comparator` is the result for that pair. `undefined` uses
 * the default rule. Cycles are still visited once.
 *
 * @param comparator - Optional override for a pair.
 * @returns `true` when the values match.
 */
export function valuesAreEqualWith({
    first,
    second,
    options,
    comparator,
}: {
    first: unknown;
    second: unknown;
    options: EqualOptionsType;
    comparator: (details: EqualVisitType) => boolean | undefined;
}): boolean {
    return equalNodeWith({
        first,
        second,
        options,
        comparator,
        seen: new WeakMap(),
        path: [],
        key: undefined,
    });
}

/**
 * Compares one pair.
 *
 * @param seen - Pairs already assumed equal while their children are compared.
 */
function equalNode({
    first,
    second,
    options,
    seen,
    path,
}: {
    first: unknown;
    second: unknown;
    options: EqualOptionsType;
    seen: WeakMap<object, WeakMap<object, true>>;
    path: PathSegmentType[];
}): boolean {
    return equalNodeWith({
        first,
        second,
        options,
        comparator: () => undefined,
        seen,
        path,
        key: undefined,
    });
}

/**
 * SameValueZero.
 *
 * `NaN` equals `NaN`. `+0` equals `-0`.
 */
export function sameValueZero({
    first,
    second,
}: {
    first: unknown;
    second: unknown;
}): boolean {
    return first === second || (first !== first && second !== second);
}

/**
 * Byte equality, including length.
 *
 * @returns `true` when the bytes match.
 */
function bytesEqual({
    first,
    second,
}: {
    first: ArrayLike<number>;
    second: ArrayLike<number>;
}): boolean {
    if (first.length !== second.length) return false;

    for (let index = 0; index < first.length; index += 1) {
        if (first[index] !== second[index]) return false;
    }

    return true;
}

/**
 * The bytes a view exposes.
 *
 * @param value - A view or typed array.
 */
function viewBytes(value: ArrayBufferView): Uint8Array {
    return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
}

/** Whether two lists of pairs match under SameValueZero, order ignored. */
function shallowEntriesEqual({
    first,
    second,
}: {
    first: readonly (readonly [unknown, unknown])[];
    second: readonly (readonly [unknown, unknown])[];
}): boolean {
    if (first.length !== second.length) return false;

    const unused = [...second];
    for (const [key, value] of first) {
        const matchIndex = unused.findIndex(
            ([otherKey, otherValue]) =>
                sameValueZero({ first: key, second: otherKey }) &&
                sameValueZero({ first: value, second: otherValue }),
        );
        if (matchIndex < 0) return false;

        unused.splice(matchIndex, 1);
    }

    return true;
}

/**
 * Whether two boxed primitives wrap the same value.
 *
 * A pair that is not boxed returns `true` so the caller can keep comparing
 * keys. `Object(1)` and `Object(2)` have no own keys, so key comparison
 * alone would call them equal.
 */
function boxedPrimitivesMatch({
    first,
    second,
}: {
    first: object;
    second: object;
}): boolean {
    const firstBoxed = readBoxedPrimitive(first);
    const secondBoxed = readBoxedPrimitive(second);
    if (firstBoxed === undefined || secondBoxed === undefined) return true;

    return sameValueZero({
        first: firstBoxed.value,
        second: secondBoxed.value,
    });
}

/** Whether two objects have the same selected keys and matching values. */
function keysMatch({
    first,
    second,
    options,
    valuesMatch,
}: {
    first: object;
    second: object;
    options: EqualOptionsType;
    valuesMatch: (left: unknown, right: unknown, key: PropertyKey) => boolean;
}): boolean {
    const firstKeys = selectedKeys({ value: first, options });
    const secondKeys = selectedKeys({ value: second, options });
    if (firstKeys.length !== secondKeys.length) return false;

    const secondKeySet = new Set(secondKeys);
    for (const key of firstKeys) {
        if (!secondKeySet.has(key)) return false;

        const left = (first as Record<PropertyKey, unknown>)[key];
        const right = (second as Record<PropertyKey, unknown>)[key];
        if (!valuesMatch(left, right, key)) return false;
    }

    return true;
}

/**
 * Compares one pair, asking `comparator` first.
 *
 * @param comparator - Returns a boolean to override the default, or `undefined` to continue.
 * @param seen - Pairs already assumed equal.
 */
function equalNodeWith({
    first,
    second,
    options,
    comparator,
    seen,
    path,
    key,
}: {
    first: unknown;
    second: unknown;
    options: EqualOptionsType;
    comparator: (details: EqualVisitType) => boolean | undefined;
    seen: WeakMap<object, WeakMap<object, true>>;
    path: PathSegmentType[];
    key: PropertyKey | undefined;
}): boolean {
    const details: EqualVisitType = { first, path, second };
    if (key !== undefined) {
        details.key = key;
    }

    const compared = comparator(details);
    if (compared !== undefined) return compared;
    if (sameValueZero({ first, second })) return true;
    if (!isObjectLikeValue(first) || !isObjectLikeValue(second)) return false;
    if (valueTag(first) !== valueTag(second)) return false;
    if (pairAlreadySeen({ seen, first, second })) return true;
    if (isDateValue(first) && isDateValue(second)) {
        return sameValueZero({
            first: first.getTime(),
            second: second.getTime(),
        });
    }

    if (isRegExpValue(first) && isRegExpValue(second)) {
        return first.source === second.source && first.flags === second.flags;
    }

    if (isURLValue(first) && isURLValue(second)) {
        return first.href === second.href;
    }

    if (isURLSearchParamsValue(first) && isURLSearchParamsValue(second)) {
        return first.toString() === second.toString();
    }

    if (isWeakMapValue(first) || isWeakSetValue(first)) return false;
    if (isArrayBufferValue(first) && isArrayBufferValue(second)) {
        return bytesEqual({
            first: new Uint8Array(first),
            second: new Uint8Array(second),
        });
    }

    if (isDataViewValue(first) && isDataViewValue(second)) {
        return bytesEqual({
            first: viewBytes(first),
            second: viewBytes(second),
        });
    }

    if (isTypedArrayValue(first) && isTypedArrayValue(second)) {
        return bytesEqual({
            first: viewBytes(first),
            second: viewBytes(second),
        });
    }

    if (isMapValue(first) && isMapValue(second)) {
        return mapsEqual({
            first,
            second,
            options,
            seen,
            path,
            comparator,
        });
    }

    if (isSetValue(first) && isSetValue(second)) {
        return setsEqual({
            first,
            second,
            options,
            seen,
            path,
            comparator,
        });
    }

    if (isErrorValue(first) && isErrorValue(second)) {
        if (first.name !== second.name || first.message !== second.message) {
            return false;
        }

        if (
            !equalNodeWith({
                first: (first as { cause?: unknown }).cause,
                second: (second as { cause?: unknown }).cause,
                options,
                comparator,
                seen,
                path: [...path, "cause"],
                key: "cause",
            })
        ) {
            return false;
        }
    }

    if (
        Array.isArray(first) &&
        Array.isArray(second) &&
        first.length !== second.length
    ) {
        return false;
    }

    if (!boxedPrimitivesMatch({ first, second })) return false;

    return keysMatch({
        first,
        second,
        options,
        valuesMatch: (left, right, property) =>
            equalNodeWith({
                first: left,
                second: right,
                options,
                comparator,
                seen,
                path:
                    typeof property === "string" || typeof property === "number"
                        ? [...path, property]
                        : path,
                key: property,
            }),
    });
}

/**
 * The primitive inside a boxed boolean, number, string, or bigint.
 *
 * @returns The wrapped value, or `undefined` when `value` is not boxed.
 */
function readBoxedPrimitive(value: object): { value: unknown } | undefined {
    const tag = valueTag(value);
    if (
        tag !== "[object Boolean]" &&
        tag !== "[object Number]" &&
        tag !== "[object String]" &&
        tag !== "[object BigInt]"
    ) {
        return undefined;
    }

    return { value: (value as { valueOf: () => unknown }).valueOf() };
}

/**
 * Own keys selected by the equality options.
 *
 * @returns The keys. Array indexes are strings, matching `Object.keys`.
 */
function selectedKeys({
    value,
    options,
}: {
    value: object;
    options: EqualOptionsType;
}): PropertyKey[] {
    const keys: PropertyKey[] = options.includeNonEnumerable
        ? Object.getOwnPropertyNames(value)
        : Object.keys(value);
    if (!options.includeSymbols) return keys;

    for (const symbol of Object.getOwnPropertySymbols(value)) {
        const descriptor = Object.getOwnPropertyDescriptor(value, symbol);
        if (options.includeNonEnumerable || descriptor?.enumerable === true) {
            keys.push(symbol);
        }
    }

    return keys;
}

/** Records a pair and reports whether it was already being compared. */
function pairAlreadySeen({
    seen,
    first,
    second,
}: {
    seen: WeakMap<object, WeakMap<object, true>>;
    first: object;
    second: object;
}): boolean {
    let partners = seen.get(first);
    if (partners === undefined) {
        partners = new WeakMap();
        seen.set(first, partners);
    }

    if (partners.has(second)) return true;

    partners.set(second, true);
    return false;
}

/**
 * Whether two maps contain the same entries under deep equality.
 *
 * @returns `true` when every entry has a match.
 */
function mapsEqual({
    first,
    second,
    options,
    seen,
    path,
    comparator,
}: {
    first: Map<unknown, unknown>;
    second: Map<unknown, unknown>;
    options: EqualOptionsType;
    seen: WeakMap<object, WeakMap<object, true>>;
    path: PathSegmentType[];
    comparator: (details: EqualVisitType) => boolean | undefined;
}): boolean {
    if (first.size !== second.size) return false;

    const unused = [...second.entries()];
    for (const [key, value] of first) {
        const valueLocation = locationForKey({ path, key });
        const matchIndex = unused.findIndex(
            ([otherKey, otherValue]) =>
                equalNodeWith({
                    first: key,
                    second: otherKey,
                    options,
                    comparator,
                    seen,
                    path,
                    key: undefined,
                }) &&
                equalNodeWith({
                    first: value,
                    second: otherValue,
                    options,
                    comparator,
                    seen,
                    path: valueLocation.path,
                    key: valueLocation.key,
                }),
        );
        if (matchIndex < 0) return false;

        unused.splice(matchIndex, 1);
    }

    return true;
}

/**
 * Whether two sets contain the same values under deep equality.
 *
 * @returns `true` when every value has a match.
 */
function setsEqual({
    first,
    second,
    options,
    seen,
    path,
    comparator,
}: {
    first: Set<unknown>;
    second: Set<unknown>;
    options: EqualOptionsType;
    seen: WeakMap<object, WeakMap<object, true>>;
    path: PathSegmentType[];
    comparator: (details: EqualVisitType) => boolean | undefined;
}): boolean {
    if (first.size !== second.size) return false;

    const unused = [...second];
    for (const value of first) {
        const matchIndex = unused.findIndex((other) =>
            equalNodeWith({
                first: value,
                second: other,
                options,
                comparator,
                seen,
                path,
                key: undefined,
            }),
        );
        if (matchIndex < 0) return false;

        unused.splice(matchIndex, 1);
    }

    return true;
}

/**
 * Path and key passed to a comparator for a map value.
 *
 * String and number keys extend the path. A symbol is the key only. An
 * object map key is not a property key, so the path stays put.
 */
function locationForKey({
    path,
    key,
}: {
    path: PathSegmentType[];
    key: unknown;
}): { path: PathSegmentType[]; key: PropertyKey | undefined } {
    if (typeof key === "string" || typeof key === "number") {
        return { key, path: [...path, key] };
    }

    if (typeof key === "symbol") return { key, path };

    return { key: undefined, path };
}
