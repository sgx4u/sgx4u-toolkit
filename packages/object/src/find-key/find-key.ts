import { readOwnProperty } from "../utils/dangerous-key.util.js";
import { assertFunction } from "../utils/describe-received.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { FindKeyArgumentsType } from "./find-key.type.js";

/**
 * Returns the first own enumerable string key that matches `predicate`.
 *
 * Keys are tested in insertion order. A truthy predicate result matches.
 * A value that is not a plain object returns `undefined`. The input is not
 * mutated.
 *
 * @returns The matching key, or `undefined` when none matches.
 * @throws {@link TypeError} When `predicate` is not a function.
 */
export function findKey(
    findKeyArguments: FindKeyArgumentsType,
): string | undefined {
    assertFunction({ value: findKeyArguments.predicate, name: "predicate" });
    if (!isPlainObjectValue(findKeyArguments.object)) return undefined;

    for (const key of Object.keys(findKeyArguments.object)) {
        if (
            findKeyArguments.predicate(
                readOwnProperty({ value: findKeyArguments.object, key }),
                key,
                findKeyArguments.object,
            )
        ) {
            return key;
        }
    }

    return undefined;
}
