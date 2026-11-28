import type { ObjectKeyListArgumentsType } from "../get-object-keys/get-object-keys.type.js";
import { readParameterRecord } from "./parameter-record.util.js";
import { isObjectLikeValue } from "./value-kind.util.js";

const keyListFields = [
    "object",
    "includeSymbols",
    "includeNonEnumerable",
] as const;

/**
 * Resolves either a bare object or the options form.
 *
 * @returns The object and the two flags, or `undefined` when the options form is incomplete.
 */
export function resolveKeyList(
    objectOrArguments: unknown,
): ObjectKeyListArgumentsType | undefined {
    const record = readParameterRecord({
        value: objectOrArguments,
        requiredKey: "object",
        allowedKeys: keyListFields,
    });
    if (
        record !== undefined &&
        (Object.hasOwn(record, "includeSymbols") ||
            Object.hasOwn(record, "includeNonEnumerable"))
    ) {
        return {
            includeNonEnumerable: record.includeNonEnumerable === true,
            includeSymbols: record.includeSymbols === true,
            object: record.object,
        };
    }

    if (record !== undefined) {
        return {
            includeNonEnumerable: false,
            includeSymbols: false,
            object: record.object,
        };
    }

    return {
        includeNonEnumerable: false,
        includeSymbols: false,
        object: objectOrArguments,
    };
}

/**
 * Lists the selected keys of an object.
 *
 * @param object - An object-like value.
 * @returns The keys. `undefined` is not returned; a non-object has no keys.
 */
export function listObjectKeys({
    object,
    includeSymbols,
    includeNonEnumerable,
}: {
    object: object;
    includeSymbols: boolean;
    includeNonEnumerable: boolean;
}): PropertyKey[] {
    const keys: PropertyKey[] = includeNonEnumerable
        ? Object.getOwnPropertyNames(object)
        : Object.keys(object);
    if (!includeSymbols) return keys;

    for (const symbol of Object.getOwnPropertySymbols(object)) {
        const descriptor = Object.getOwnPropertyDescriptor(object, symbol);
        if (includeNonEnumerable || descriptor?.enumerable === true) {
            keys.push(symbol);
        }
    }

    return keys;
}

/**
 * Lists keys when `value` is object-like.
 *
 * @returns The keys, or `undefined` when `value` is not object-like.
 */
export function keysOf({
    value,
    includeSymbols,
    includeNonEnumerable,
}: {
    value: unknown;
    includeSymbols: boolean;
    includeNonEnumerable: boolean;
}): PropertyKey[] | undefined {
    if (!isObjectLikeValue(value)) return undefined;

    return listObjectKeys({
        object: value,
        includeSymbols,
        includeNonEnumerable,
    });
}
