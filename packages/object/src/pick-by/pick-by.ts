import { readArgumentRecord } from "../utils/argument-record.util.js";
import { formatExpectedError } from "@sgx4u/internal";
import { assertFunction } from "../utils/describe-received.util.js";

import {
    createDictionary,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { PickByArgumentsType } from "./pick-by.type.js";

/**
 * Copies the own enumerable string keys selected by `predicate`.
 *
 * The predicate is called as `predicate(value, key, object)` for each own
 * enumerable string key. A truthy result copies the key. The result is
 * always a new object when `object` is a plain object, including when no
 * key is selected. The input is not mutated. Nested values keep their
 * references.
 *
 * Dangerous keys that the predicate selects are written with
 * `Object.defineProperty`. Symbol keys are not visited. Arrays, primitives,
 * `null`, and other non-plain values return `undefined` and the predicate
 * is not called. A predicate that is not a function raises `TypeError`
 * before that check.
 *
 * A missing or non-object arguments value raises `TypeError`.
 *
 * @throws {@link TypeError} When the arguments value is not an object, or when `predicate` is not a function.
 */
export function pickBy(
    pickByArguments: PickByArgumentsType,
): Record<string, unknown> | undefined {
    const resolved = readArgumentRecord<PickByArgumentsType>(pickByArguments);
    if (resolved === undefined) {
        throw new TypeError(
            formatExpectedError(
                "pickBy",
                "pickByArguments",
                "a plain object",
                pickByArguments,
            ),
        );
    }

    assertFunction({
        functionName: "pickBy",
        value: resolved.predicate,
        name: "predicate",
    });
    if (!isPlainObjectValue(resolved.object)) return undefined;

    const result = createDictionary(resolved.object);
    for (const key of Object.keys(resolved.object)) {
        const value = readOwnProperty({ value: resolved.object, key });
        if (!resolved.predicate(value, key, resolved.object)) {
            continue;
        }

        writeOwnProperty({
            functionName: "pickBy",
            target: result,
            key,
            value,
            prototypeKeys: "keep",
        });
    }

    return result;
}
