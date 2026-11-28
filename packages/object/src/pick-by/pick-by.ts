import { assertFunction } from "../utils/describe-received.util.js";
import {
    createDictionary,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { PickByParamsType } from "./pick-by.type.js";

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
 */
export function pickBy(
    params: PickByParamsType,
): Record<string, unknown> | undefined {
    assertFunction({ value: params.predicate, name: "predicate" });
    if (!isPlainObjectValue(params.object)) return undefined;
    const result = createDictionary(params.object);
    for (const key of Object.keys(params.object)) {
        const value = readOwnProperty({ value: params.object, key });
        if (!params.predicate(value, key, params.object)) {
            continue;
        }
        writeOwnProperty({ target: result, key, value, prototypeKeys: "keep" });
    }
    return result;
}
