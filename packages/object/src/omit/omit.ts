import { readArgumentRecord } from "../utils/argument-record.util.js";
import {
    createDictionary,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { OmitArgumentsType } from "./omit.type.js";

/**
 * Copies a plain object without the named keys.
 *
 * Only own enumerable string keys are considered. When none of those keys
 * are named, the same object is returned. Otherwise the result is a new
 * object and the input is not mutated. Nested values keep their references.
 * A null-prototype source stays null-prototype.
 *
 * Symbol keys and non-enumerable keys are not copied onto a new result.
 * They remain only when the same object is returned. Dangerous keys that
 * are copied use `Object.defineProperty`, so `Object.prototype` is unchanged.
 *
 * Arrays, primitives, `null`, and other non-plain values return `undefined`.
 *
 * A missing or non-object arguments value returns `undefined`.
 */
export function omit(
    omitArguments: OmitArgumentsType,
): Record<string, unknown> | undefined {
    const resolved = readArgumentRecord<OmitArgumentsType>(omitArguments);
    if (resolved === undefined) return undefined;

    if (!isPlainObjectValue(resolved.object) || !Array.isArray(resolved.keys)) {
        return undefined;
    }

    const excluded = namesFromKeys(resolved.keys);
    for (const key of Object.keys(resolved.object)) {
        if (excluded.has(key)) {
            return copyRemainingKeys({
                source: resolved.object,
                excluded,
            });
        }
    }

    return resolved.object;
}

/** Copies enumerable string keys that are not excluded. */
function copyRemainingKeys({
    source,
    excluded,
}: {
    source: Record<string, unknown>;
    excluded: ReadonlySet<string>;
}): Record<string, unknown> {
    const result = createDictionary(source);
    for (const key of Object.keys(source)) {
        if (excluded.has(key)) {
            continue;
        }

        writeOwnProperty({
            functionName: "omit",
            target: result,
            key,
            value: readOwnProperty({ value: source, key }),
            prototypeKeys: "keep",
        });
    }

    return result;
}

/**
 * Collects string names from a key list.
 *
 * Numbers are converted with `String`. Symbols are ignored because `omit`
 * walks enumerable string keys.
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
