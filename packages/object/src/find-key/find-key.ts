import { readArgumentRecord } from "../utils/argument-record.util.js";
import { readOwnProperty } from "../utils/dangerous-key.util.js";
import { formatExpectedError } from "@sgx4u/internal";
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
 * A missing or non-object arguments value raises `TypeError`.
 *
 * @returns The matching key, or `undefined` when none matches.
 * @throws {@link TypeError} When the arguments value is not an object, or when `predicate` is not a function.
 */
export function findKey(
    findKeyArguments: FindKeyArgumentsType,
): string | undefined {
    const resolved = readArgumentRecord<FindKeyArgumentsType>(findKeyArguments);
    if (resolved === undefined) {
        throw new TypeError(
            formatExpectedError(
                "findKey",
                "findKeyArguments",
                "a plain object",
                findKeyArguments,
            ),
        );
    }

    assertFunction({
        functionName: "findKey",
        value: resolved.predicate,
        name: "predicate",
    });
    if (!isPlainObjectValue(resolved.object)) return undefined;

    for (const key of Object.keys(resolved.object)) {
        if (
            resolved.predicate(
                readOwnProperty({ value: resolved.object, key }),
                key,
                resolved.object,
            )
        ) {
            return key;
        }
    }

    return undefined;
}
