import { duplicateValuePolicies } from "../constants/object-options.constants.js";
import type { DuplicateValuesType } from "./invert.type.js";
import type { InvertResultType } from "./invert.type.js";
import type { InvertArgumentsType } from "./invert.type.js";
import { describeReceived } from "@sgx4u/internal";
import { readChoice } from "../utils/describe-received.util.js";

import {
    createDictionary,
    isDangerousKey,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";

const invertFields = ["object", "duplicateValues"] as const;

/**
 * Swaps the keys and values of a plain object.
 *
 * Pass the object, or `{ object, duplicateValues }`. The options form is
 * recognized when the argument is a plain object that owns `object` and has
 * no keys outside `object` and `duplicateValues`. A string, number, or symbol
 * value becomes the new key. Every other value is keyed with `String(value)`.
 * The stored value is the original key. `"last"` overwrites, `"first"` keeps
 * the earliest key, `"array"` groups keys, and `"throw"` raises `RangeError`.
 * Dangerous keys such as `"__proto__"` are skipped. The input is not mutated.
 * `null`, primitives, and arrays return `undefined`.
 *
 * @param object - A plain object, or the options object.
 * @throws {@link RangeError} When `duplicateValues` is unknown, or when it is `"throw"` and a key repeats.
 */
export function invert(
    invertArguments: InvertArgumentsType & { duplicateValues: "array" },
): Record<string, string[]> | undefined;
export function invert(
    invertArguments: InvertArgumentsType & {
        duplicateValues?: "last" | "first" | "throw";
    },
): Record<string, string> | undefined;
export function invert(
    invertArguments: InvertArgumentsType,
): InvertResultType | undefined;
/**
 * @param object - A plain object inverted with the `"last"` policy.
 */
export function invert(object: object): Record<string, string> | undefined;
/**
 * @param objectOrArguments - A plain object or the options object.
 */
export function invert(
    objectOrArguments: unknown,
): InvertResultType | undefined {
    const resolved = resolveInvert(objectOrArguments);
    const policy = readChoice({
        functionName: "invert",
        value: resolved.duplicateValues,
        name: "duplicateValues",
        allowed: duplicateValuePolicies,
        fallback: "last",
    });
    if (!isPlainObjectValue(resolved.object)) return undefined;

    return invertPlain({ source: resolved.object, policy });
}

/**
 * Reads a bare object or the options object.
 *
 * A bare object always uses the default policy. Validation of that policy
 * happens in the caller.
 *
 * @returns The object and the raw policy. The object may still be a non-object.
 */
function resolveInvert(objectOrArguments: unknown): InvertArgumentsType {
    const record = readParameterRecord({
        value: objectOrArguments,
        requiredKey: "object",
        allowedKeys: invertFields,
    });
    if (record !== undefined) {
        return {
            object: record.object,
            ...(record.duplicateValues === undefined
                ? {}
                : {
                      duplicateValues:
                          record.duplicateValues as DuplicateValuesType,
                  }),
        };
    }

    return { object: objectOrArguments };
}

/**
 * Inverts the own enumerable string keys of `source`.
 *
 * @returns The inverted dictionary. Null-prototype inputs stay null-prototype.
 * @throws {@link RangeError} When `policy` is `"throw"` and a key repeats.
 */
function invertPlain({
    source,
    policy,
}: {
    source: Record<string, unknown>;
    policy: DuplicateValuesType;
}): InvertResultType {
    const result = createDictionary(source);
    for (const key of Object.keys(source)) {
        const inverted = invertKey(source[key]);
        if (isDangerousKey(inverted)) {
            continue;
        }

        if (policy === "array") {
            appendGroup({ result, key: inverted, originalKey: key });
            continue;
        }

        if (Object.hasOwn(result, inverted)) {
            if (policy === "first") {
                continue;
            }

            if (policy === "throw") {
                throw new RangeError(
                    `invert: expected no duplicate value when "duplicateValues" is "throw", but received ${describeReceived(inverted)}.`,
                );
            }
        }

        writeOwnProperty({
            functionName: "invert",
            target: result,
            key: inverted,
            value: key,
            prototypeKeys: "skip",
        });
    }

    return result as InvertResultType;
}

/**
 * The key used for `value` in the inverted object.
 *
 * @returns The value when it is already a property key, otherwise `String(value)`.
 */
function invertKey(value: unknown): PropertyKey {
    if (
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "symbol"
    ) {
        return value;
    }

    return String(value);
}

/**
 * Pushes `originalKey` onto the group stored at `key`.
 *
 * @param result - The inverted object. It is mutated.
 */
function appendGroup({
    result,
    key,
    originalKey,
}: {
    result: object;
    key: PropertyKey;
    originalKey: string;
}): void {
    const existing = readOwnProperty({ value: result, key });
    if (Array.isArray(existing)) {
        existing.push(originalKey);
        return;
    }

    writeOwnProperty({
        functionName: "invert",
        target: result,
        key,
        value: [originalKey],
        prototypeKeys: "skip",
    });
}
