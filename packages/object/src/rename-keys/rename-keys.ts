import type { RenameKeysArgumentsType } from "./rename-keys.type.js";
import { formatExpectedError } from "@sgx4u/internal";

import {
    createDictionary,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";

const renameFields = ["object", "mapping", "deep"] as const;

/**
 * Copies a plain object, renaming keys listed in `mapping`.
 *
 * Keys that are not listed are copied. The same mapping is used at every
 * level when `deep` is true, including objects inside arrays. A repeated
 * reference stays shared, and a cycle points at the new object. When two keys
 * land on the same name, the later value wins. A dangerous target name is
 * skipped. The input is not mutated. `null`, primitives, and arrays return
 * `undefined`.
 *
 * @throws {@link TypeError} When `mapping` is not a plain object.
 */
export function renameKeys(
    renameKeysArguments: RenameKeysArgumentsType,
): Record<string, unknown> | undefined {
    if (
        !readParameterRecord({
            value: renameKeysArguments,
            requiredKey: "object",
            allowedKeys: renameFields,
        })
    )
        return undefined;
    const mapping = readMapping(renameKeysArguments.mapping);
    if (!isPlainObjectValue(renameKeysArguments.object)) return undefined;

    return renameContainer({
        source: renameKeysArguments.object,
        mapping,
        deep: renameKeysArguments.deep === true,
        clones: new WeakMap(),
    }) as Record<string, unknown>;
}

/**
 * Reads `mapping` after the options object has been recognized.
 *
 * @throws {@link TypeError} When `value` is not a plain object.
 */
function readMapping(value: unknown): Readonly<Record<string, unknown>> {
    if (!isPlainObjectValue(value)) {
        throw new TypeError(
            formatExpectedError(
                "renameKeys",
                "mapping",
                "a plain object",
                value,
            ),
        );
    }

    return value;
}

/**
 * Renames one plain object or copies one array.
 *
 * @param clones - Containers already renamed during this call.
 */
function renameContainer({
    source,
    mapping,
    deep,
    clones,
}: {
    source: object;
    mapping: Readonly<Record<string, unknown>>;
    deep: boolean;
    clones: WeakMap<object, object>;
}): object {
    const cached = clones.get(source);
    if (cached !== undefined) return cached;
    if (Array.isArray(source)) {
        return renameArray({ source, mapping, deep, clones });
    }

    return renameObject({
        source: source as Record<string, unknown>,
        mapping,
        deep,
        clones,
    });
}

/**
 * Copies an array, renaming plain objects inside it when `deep` is true.
 *
 * @param clones - Containers already renamed during this call.
 * @returns A new array of the same length. Holes stay holes.
 */
function renameArray({
    source,
    mapping,
    deep,
    clones,
}: {
    source: readonly unknown[];
    mapping: Readonly<Record<string, unknown>>;
    deep: boolean;
    clones: WeakMap<object, object>;
}): unknown[] {
    const copy: unknown[] = [];
    clones.set(source, copy);
    copy.length = source.length;
    for (let index = 0; index < source.length; index += 1) {
        if (!Object.hasOwn(source, index)) {
            continue;
        }
        copy[index] = renameChild({
            value: source[index],
            mapping,
            deep,
            clones,
        });
    }

    return copy;
}

/**
 * Copies a plain object, applying `mapping` to each key.
 *
 * @param clones - Containers already renamed during this call.
 * @returns A new dictionary. A null-prototype source stays null-prototype.
 */
function renameObject({
    source,
    mapping,
    deep,
    clones,
}: {
    source: Record<string, unknown>;
    mapping: Readonly<Record<string, unknown>>;
    deep: boolean;
    clones: WeakMap<object, object>;
}): Record<string, unknown> {
    const result = createDictionary(source);
    clones.set(source, result);

    for (const key of Object.keys(source)) {
        const stored = renameChild({
            value: source[key],
            mapping,
            deep,
            clones,
        });
        writeOwnProperty({
            functionName: "renameKeys",
            target: result,
            key: renamedKey({ mapping, key }),
            value: stored,
            prototypeKeys: "skip",
        });
    }

    return result;
}

/**
 * Renames `value` when it is a nested container and `deep` is true.
 *
 * @param clones - Containers already renamed during this call.
 */
function renameChild({
    value,
    mapping,
    deep,
    clones,
}: {
    value: unknown;
    mapping: Readonly<Record<string, unknown>>;
    deep: boolean;
    clones: WeakMap<object, object>;
}): unknown {
    if (!deep) return value;
    if (isPlainObjectValue(value) || Array.isArray(value)) {
        return renameContainer({ source: value, mapping, deep, clones });
    }

    return value;
}

/**
 * The name to use for `key`.
 *
 * @returns The mapped name, or `key` when it is not listed or the target is not a property key.
 */
function renamedKey({
    mapping,
    key,
}: {
    mapping: Readonly<Record<string, unknown>>;
    key: string;
}): PropertyKey {
    if (!Object.hasOwn(mapping, key)) return key;

    const target = mapping[key];
    if (
        typeof target === "string" ||
        typeof target === "number" ||
        typeof target === "symbol"
    ) {
        return target;
    }

    return key;
}
