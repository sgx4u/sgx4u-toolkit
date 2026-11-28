import { readOwnProperty } from "../utils/dangerous-key.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";

/**
 * Copies the own enumerable string keys of `object` into a `Map`.
 *
 * Symbol keys are not included. Insertion order is preserved. A value that
 * is not object-like returns `undefined`. The input is not mutated.
 */
export function toMap(object: unknown): Map<string, unknown> | undefined {
    if (!isObjectLikeValue(object)) return undefined;

    const map = new Map<string, unknown>();
    for (const key of Object.keys(object)) {
        map.set(key, readOwnProperty({ value: object, key }));
    }

    return map;
}
