import {
    createDictionary,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type {
    SplitObjectParamsType,
    SplitObjectResultType,
} from "./split-object.type.js";

/**
 * Splits a plain object into the named keys and the rest.
 *
 * Each own enumerable string key is visited once and written to either
 * `picked` or `omitted`. Missing names are left out of `picked`. Both
 * results are new objects. The input is not mutated. Nested values keep
 * their references. A null-prototype source produces null-prototype results.
 *
 * Dangerous keys are written with `Object.defineProperty`. Symbol keys and
 * non-enumerable keys are not copied. Arrays, primitives, `null`, and other
 * non-plain values return `undefined`.
 *
 * @returns The two objects, or `undefined` when the input is not valid.
 */
export function splitObject(
    params: SplitObjectParamsType,
): SplitObjectResultType | undefined {
    if (!isPlainObjectValue(params.object) || !Array.isArray(params.keys))
        return undefined;
    const selected = namesFromKeys(params.keys);
    const picked = createDictionary(params.object);
    const omitted = createDictionary(params.object);
    for (const key of Object.keys(params.object)) {
        const target = selected.has(key) ? picked : omitted;
        writeOwnProperty({
            target,
            key,
            value: readOwnProperty({ value: params.object, key }),
            prototypeKeys: "keep",
        });
    }
    return { picked, omitted };
}

/**
 * Collects string names from a key list.
 *
 * Numbers are converted with `String`. Symbols are ignored because the
 * split walks enumerable string keys.
 */
function namesFromKeys(keys: readonly unknown[]): Set<string> {
    const names: Set<string> = new Set();
    for (const key of keys) {
        if (typeof key === "string") {
            names.add(key);
            continue;
        }
        if (typeof key === "number") {
            names.add(String(key));
        }
    }
    return names;
}
