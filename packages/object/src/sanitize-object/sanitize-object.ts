import { cloneDeepValue } from "../utils/clone.util.js";
import {
    createDictionary,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import {
    isObjectLikeValue,
    isPlainObjectValue,
} from "../utils/value-kind.util.js";
import type { SanitizeObjectArgumentsType } from "./sanitize-object.type.js";

const sanitizeFields = ["object", "deep"] as const;

/**
 * Copies `object` and drops `__proto__`, `prototype`, and `constructor`.
 *
 * Pass an object, or `{ object, deep }`. `deep` uses `cloneDeepValue` with
 * prototypes stripped and dangerous keys skipped. Cycles are preserved on
 * the clone. A shallow copy drops dangerous keys at the top level only.
 * The input is not mutated.
 *
 * @returns The copy, or `undefined` when the value is not object-like.
 */
export function sanitizeObject(
    sanitizeObjectArguments: SanitizeObjectArgumentsType,
): object | undefined;
export function sanitizeObject(object: unknown): object | undefined;
/**
 * @param objectOrArguments - An object or the options object.
 */
export function sanitizeObject(objectOrArguments: unknown): object | undefined {
    const resolved = resolveSanitize(objectOrArguments);
    if (!isObjectLikeValue(resolved.object)) return undefined;
    if (!resolved.deep) {
        const shallow = sanitizeShallow(resolved.object);
        return shallow;
    }

    return cloneDeepValue({
        value: resolved.object,
        options: {
            functionName: "sanitizeObject",
            circular: "preserve",
            prototypeKeys: "skip",
            prototypes: "strip",
        },
    }) as object;
}

/** Reads a bare object or the options object. */
function resolveSanitize(objectOrArguments: unknown): {
    deep: boolean;
    object: unknown;
} {
    const record = readParameterRecord({
        value: objectOrArguments,
        requiredKey: "object",
        allowedKeys: sanitizeFields,
    });
    if (record !== undefined) {
        return {
            deep: record.deep !== false,
            object: record.object,
        };
    }

    return { deep: true, object: objectOrArguments };
}

/**
 * Copies one level and drops dangerous keys.
 *
 * Arrays are sliced. Other objects copy own enumerable string keys onto a
 * plain object. A null prototype stays null. A class instance becomes plain.
 *
 * @param value - An object-like value.
 */
function sanitizeShallow(value: object): object {
    if (Array.isArray(value)) return value.slice();

    const source = isPlainObjectValue(value) ? value : undefined;
    const target = createDictionary(source);
    for (const key of Object.keys(value)) {
        writeOwnProperty({
            functionName: "sanitizeObject",
            target,
            key,
            value: readOwnProperty({ value, key }),
            prototypeKeys: "skip",
        });
    }

    return target;
}
