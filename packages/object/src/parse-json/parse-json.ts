import {
    createDictionary,
    isDangerousKey,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { assertFunction } from "../utils/describe-received.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type {
    JSONReviverType,
    ParseJSONArgumentsType,
} from "./parse-json.type.js";

const parseFields = ["text", "reviver"] as const;

type ParsedArgumentsType = {
    reviver: JSONReviverType | undefined;
    text: unknown;
};

/**
 * Parses JSON text and drops `__proto__`, `prototype`, and `constructor`.
 *
 * Pass a string, or `{ text, reviver }`. Invalid JSON and a non-string
 * `text` return `undefined`. A reviver still cannot keep a dangerous key.
 * The reviver runs inside `JSON.parse`, and a final walk drops dangerous
 * keys a reviver may have built itself.
 */
export function parseJSON(text: string): unknown;
/** @throws {@link TypeError} When `reviver` is present and is not a function. */
export function parseJSON(parseJSONArguments: ParseJSONArgumentsType): unknown;
/**
 * @param text - A value that is not JSON text. Non-strings return `undefined`.
 */
export function parseJSON(text: unknown): unknown;
/**
 * @param textOrArguments - JSON text or the options object.
 */
export function parseJSON(textOrArguments: unknown): unknown {
    const resolved = resolveParse(textOrArguments);
    if (resolved === undefined || typeof resolved.text !== "string") {
        return undefined;
    }

    try {
        const parsed: unknown = JSON.parse(
            resolved.text,
            function revive(
                this: unknown,
                key: string,
                value: unknown,
            ): unknown {
                const revived = callReviver({
                    reviver: resolved.reviver,
                    holder: this,
                    key,
                    value,
                });
                if (isDangerousKey(key)) return undefined;

                return revived;
            },
        );
        return dropDangerous({ value: parsed, copies: new WeakMap() });
    } catch (error) {
        if (error instanceof SyntaxError) return undefined;

        throw error;
    }
}

/**
 * Reads the string form or the options form.
 *
 * @returns The text and reviver, or `undefined` when the argument is neither.
 * @throws {@link TypeError} When `reviver` is present and is not a function.
 */
function resolveParse(
    textOrArguments: unknown,
): ParsedArgumentsType | undefined {
    if (typeof textOrArguments === "string") {
        return { reviver: undefined, text: textOrArguments };
    }

    const record = readParameterRecord({
        value: textOrArguments,
        requiredKey: "text",
        allowedKeys: parseFields,
    });
    if (record === undefined) return undefined;

    return {
        reviver: readReviver(record.reviver),
        text: record.text,
    };
}

/**
 * Reads `reviver` from the options object.
 *
 * An omitted reviver is `undefined`. Any other non-function throws.
 *
 * @param reviver - The option value. It may be absent.
 * @throws {@link TypeError} When `reviver` is present and is not a function.
 */
function readReviver(reviver: unknown): JSONReviverType | undefined {
    if (reviver === undefined) return undefined;

    assertFunction({
        functionName: "parseJSON",
        value: reviver,
        name: "reviver",
    });
    return reviver as JSONReviverType;
}

/**
 * Calls the user's reviver, or returns `value` when there is none.
 *
 * @param key - The current key. The root key is `""`.
 */
function callReviver({
    reviver,
    holder,
    key,
    value,
}: {
    reviver: JSONReviverType | undefined;
    holder: unknown;
    key: string;
    value: unknown;
}): unknown {
    if (reviver === undefined) return value;

    return reviver.call(holder, key, value);
}

/**
 * Copies plain objects and arrays that contain a dangerous key.
 *
 * Objects with no dangerous key keep their references. Cycles point at the
 * copy that is already being built.
 *
 * @param copies - Values already visited, mapped to the value that replaced them.
 */
function dropDangerous({
    value,
    copies,
}: {
    value: unknown;
    copies: WeakMap<object, unknown>;
}): unknown {
    if (Array.isArray(value)) return dropDangerousArray({ value, copies });
    if (!isPlainObjectValue(value)) return value;

    const existing = copies.get(value);
    if (existing !== undefined) return existing;

    const copy = createDictionary(value);
    copies.set(value, copy);
    let changed = false;
    for (const key of Object.keys(value)) {
        if (isDangerousKey(key)) {
            changed = true;
            continue;
        }

        const current = readOwnProperty({ value, key });
        const next = dropDangerous({ value: current, copies });
        writeOwnProperty({
            functionName: "parseJSON",
            target: copy,
            key,
            value: next,
            prototypeKeys: "skip",
        });
        if (!Object.is(next, current)) {
            changed = true;
        }
    }

    if (!changed) {
        copies.set(value, value);
        return value;
    }

    return copy;
}

/**
 * Drops dangerous keys inside an array's elements.
 *
 * @param copies - Values already visited.
 * @returns The same array when nothing changed, otherwise a copy.
 */
function dropDangerousArray({
    value,
    copies,
}: {
    value: unknown[];
    copies: WeakMap<object, unknown>;
}): unknown {
    const existing = copies.get(value);
    if (existing !== undefined) return existing;

    const copy: unknown[] = [];
    copies.set(value, copy);
    let changed = false;
    for (let index = 0; index < value.length; index += 1) {
        if (!Object.hasOwn(value, index)) {
            continue;
        }

        const current = value[index];
        const next = dropDangerous({ value: current, copies });
        copy[index] = next;
        if (!Object.is(next, current)) {
            changed = true;
        }
    }

    if (!changed) {
        copies.set(value, value);
        return value;
    }

    return copy;
}
