import { readOwnProperty } from "../utils/dangerous-key.util.js";
import { assertFunction } from "../utils/describe-received.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { FindKeyParamsType } from "./find-key.type.js";

/**
 * Returns the first own enumerable string key that matches `predicate`.
 *
 * Keys are tested in insertion order. A truthy predicate result matches.
 * A value that is not a plain object returns `undefined`. The input is not
 * mutated.
 *
 * @returns The matching key, or `undefined` when none matches.
 * @throws {TypeError} When `predicate` is not a function.
 */
export function findKey(params: FindKeyParamsType): string | undefined {
    assertFunction({ value: params.predicate, name: "predicate" });
    if (!isPlainObjectValue(params.object)) return undefined;
    for (const key of Object.keys(params.object)) {
        if (
            params.predicate(
                readOwnProperty({ value: params.object, key }),
                key,
                params.object,
            )
        ) {
            return key;
        }
    }
    return undefined;
}
