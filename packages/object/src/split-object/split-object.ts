import { readArgumentRecord } from "../utils/argument-record.util.js";
import {
    createDictionary,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type {
    SplitObjectArgumentsType,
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
 * A missing or non-object arguments value returns `undefined`.
 *
 * @returns The two objects, or `undefined` when the input is not valid.
 */
export function splitObject(
    splitObjectArguments: SplitObjectArgumentsType,
): SplitObjectResultType | undefined {
    const resolved =
        readArgumentRecord<SplitObjectArgumentsType>(splitObjectArguments);
    if (resolved === undefined) return undefined;

    if (!isPlainObjectValue(resolved.object) || !Array.isArray(resolved.keys)) {
        return undefined;
    }

    const selected = namesFromKeys(resolved.keys);
    const picked = createDictionary(resolved.object);
    const omitted = createDictionary(resolved.object);
    for (const key of Object.keys(resolved.object)) {
        const target = selected.has(key) ? picked : omitted;
        writeOwnProperty({
            functionName: "splitObject",
            target,
            key,
            value: readOwnProperty({ value: resolved.object, key }),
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
