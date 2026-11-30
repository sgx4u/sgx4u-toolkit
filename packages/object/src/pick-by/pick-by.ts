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
 * @throws {@link TypeError} When `predicate` is not a function.
 */
export function pickBy(
    pickByArguments: PickByArgumentsType,
): Record<string, unknown> | undefined {
    assertFunction({ value: pickByArguments.predicate, name: "predicate" });
    if (!isPlainObjectValue(pickByArguments.object)) return undefined;

    const result = createDictionary(pickByArguments.object);
    for (const key of Object.keys(pickByArguments.object)) {
        const value = readOwnProperty({ value: pickByArguments.object, key });
        if (!pickByArguments.predicate(value, key, pickByArguments.object)) {
            continue;
        }

        writeOwnProperty({ target: result, key, value, prototypeKeys: "keep" });
    }

    return result;
}
