import { readOwnProperty } from "../utils/dangerous-key.util.js";
import { assertFunction } from "../utils/describe-received.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { FindLastKeyParamsType } from "./find-last-key.type.js";

/**
 * Returns the last own enumerable string key that matches `predicate`.
 *
 * Keys are tested from the end of the insertion order. A truthy predicate
 * result matches. A value that is not a plain object returns `undefined`.
 * The input is not mutated.
 *
 * @returns The matching key, or `undefined` when none matches.
 * @throws {TypeError} When `predicate` is not a function.
 */
export function findLastKey(params: FindLastKeyParamsType): string | undefined {
    assertFunction({ value: params.predicate, name: "predicate" });
    if (!isPlainObjectValue(params.object)) return undefined;
    const keys = Object.keys(params.object);
    for (let index = keys.length - 1; index >= 0; index -= 1) {
        const key = keys[index];
        if (key === undefined) {
            continue;
        }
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
