import { assertFunction } from "../utils/describe-received.util.js";
import {
    createDictionary,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { OmitByParamsType } from "./omit-by.type.js";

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
 */
export function omitBy(
    params: OmitByParamsType,
): Record<string, unknown> | undefined {
    assertFunction({ value: params.predicate, name: "predicate" });
    if (!isPlainObjectValue(params.object)) return undefined;
    const dropped = keysToDrop({
        source: params.object,
        predicate: params.predicate,
    });
    if (dropped.size === 0) return params.object;
    return copyRemainingKeys({ source: params.object, dropped });
}

/** Lists enumerable string keys the predicate wants removed. */
function keysToDrop({
    source,
    predicate,
}: {
    source: Record<string, unknown>;
    predicate: OmitByParamsType["predicate"];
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
            target: result,
            key,
            value: readOwnProperty({ value: source, key }),
            prototypeKeys: "keep",
        });
    }
    return result;
}
