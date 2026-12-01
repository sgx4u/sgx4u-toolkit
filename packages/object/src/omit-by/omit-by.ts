import { readArgumentRecord } from "../utils/argument-record.util.js";
import { formatExpectedError } from "@sgx4u/internal";
import { assertFunction } from "../utils/describe-received.util.js";

import {
    createDictionary,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { OmitByArgumentsType } from "./omit-by.type.js";

/**
 * Copies a plain object without the keys selected by `predicate`.
 *
 * The predicate is called as `predicate(value, key, object)` for each own
 * enumerable string key. A truthy result drops the key. When every key is
 * kept, the same object is returned. Otherwise the result is a new object.
 * The input is not mutated. Nested values keep their references.
 *
 * Dangerous keys that remain are written with `Object.defineProperty`.
 * Symbol keys are not visited and are not copied onto a new result. Arrays,
 * primitives, `null`, and other non-plain values return `undefined` and the
 * predicate is not called. A predicate that is not a function raises
 * `TypeError` before that check.
 *
 * A missing or non-object arguments value raises `TypeError`.
 *
 * @throws {@link TypeError} When the arguments value is not an object, or when `predicate` is not a function.
 */
export function omitBy(
    omitByArguments: OmitByArgumentsType,
): Record<string, unknown> | undefined {
    const resolved = readArgumentRecord<OmitByArgumentsType>(omitByArguments);
    if (resolved === undefined) {
        throw new TypeError(
            formatExpectedError(
                "omitBy",
                "omitByArguments",
                "a plain object",
                omitByArguments,
            ),
        );
    }

    assertFunction({
        functionName: "omitBy",
        value: resolved.predicate,
        name: "predicate",
    });
    if (!isPlainObjectValue(resolved.object)) return undefined;

    const dropped = keysToDrop({
        source: resolved.object,
        predicate: resolved.predicate,
    });
    if (dropped.size === 0) return resolved.object;

    return copyRemainingKeys({ source: resolved.object, dropped });
}

/** Lists enumerable string keys the predicate wants removed. */
function keysToDrop({
    source,
    predicate,
}: {
    source: Record<string, unknown>;
    predicate: OmitByArgumentsType["predicate"];
}): Set<string> {
    const dropped: Set<string> = new Set();
    for (const key of Object.keys(source)) {
        if (predicate(readOwnProperty({ value: source, key }), key, source)) {
            dropped.add(key);
        }
    }

    return dropped;
}

/** Copies enumerable string keys that were not dropped. */
function copyRemainingKeys({
    source,
    dropped,
}: {
    source: Record<string, unknown>;
    dropped: ReadonlySet<string>;
}): Record<string, unknown> {
    const result = createDictionary(source);
    for (const key of Object.keys(source)) {
        if (dropped.has(key)) {
            continue;
        }

        writeOwnProperty({
            functionName: "omitBy",
            target: result,
            key,
            value: readOwnProperty({ value: source, key }),
            prototypeKeys: "keep",
        });
    }

    return result;
}
