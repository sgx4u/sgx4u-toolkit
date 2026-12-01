import type { KeyMapperType, MapKeysArgumentsType } from "./map-keys.type.js";
import { assertFunction } from "../utils/describe-received.util.js";
import {
    createDictionary,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";

const mapKeyFields = ["object", "mapper", "deep"] as const;

/**
 * Copies a plain object with keys replaced by `mapper`.
 *
 * `mapper` is called as `mapper(key, value, object)` with the original value.
 * The stored value is that same value when `deep` is false. When `deep` is
 * true, nested plain objects and objects inside arrays are mapped first, and
 * a repeated reference stays shared. A cycle points at the new object. A
 * mapped key of `"__proto__"`, `"prototype"`, or `"constructor"` is skipped.
 * When two keys map to the same name, the later value wins. The input is not
 * mutated. `null`, primitives, and arrays return `undefined`.
 *
 * @throws {@link TypeError} When `mapper` is not a function.
 */
export function mapKeys(
    mapKeysArguments: MapKeysArgumentsType,
): Record<string, unknown> | undefined {
    if (
        !readParameterRecord({
            value: mapKeysArguments,
            requiredKey: "object",
            allowedKeys: mapKeyFields,
        })
    )
        return undefined;
    assertFunction({
        functionName: "mapKeys",
        value: mapKeysArguments.mapper,
        name: "mapper",
    });
    if (!isPlainObjectValue(mapKeysArguments.object)) return undefined;

    return mapKeyContainer({
        source: mapKeysArguments.object,
        mapper: mapKeysArguments.mapper as KeyMapperType,
        deep: mapKeysArguments.deep === true,
        clones: new WeakMap(),
    }) as Record<string, unknown>;
}

/**
 * Maps keys of one plain object or copies one array.
 *
 * The clone is registered before its children are mapped, so a cycle points
 * at the new container.
 *
 * @param clones - Containers already mapped during this call.
 */
function mapKeyContainer({
    source,
    mapper,
    deep,
    clones,
}: {
    source: object;
    mapper: KeyMapperType;
    deep: boolean;
    clones: WeakMap<object, object>;
}): object {
    const cached = clones.get(source);
    if (cached !== undefined) return cached;
    if (Array.isArray(source)) {
        return mapKeyArray({ source, mapper, deep, clones });
    }

    return mapKeyObject({
        source: source as Record<string, unknown>,
        mapper,
        deep,
        clones,
    });
}

/**
 * Copies an array, mapping plain objects inside it when `deep` is true.
 *
 * @param clones - Containers already mapped during this call.
 * @returns A new array of the same length. Holes stay holes.
 */
function mapKeyArray({
    source,
    mapper,
    deep,
    clones,
}: {
    source: readonly unknown[];
    mapper: KeyMapperType;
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
        copy[index] = mapKeyChild({
            value: source[index],
            mapper,
            deep,
            clones,
        });
    }

    return copy;
}

/**
 * Copies a plain object with mapped keys.
 *
 * @param source - The object being copied. A class instance yields an empty dictionary.
 * @param clones - Containers already mapped during this call.
 * @returns A new dictionary. A null-prototype source stays null-prototype.
 */
function mapKeyObject({
    source,
    mapper,
    deep,
    clones,
}: {
    source: Record<string, unknown>;
    mapper: KeyMapperType;
    deep: boolean;
    clones: WeakMap<object, object>;
}): Record<string, unknown> {
    const result = createDictionary(source);
    clones.set(source, result);

    for (const key of Object.keys(source)) {
        const value = source[key];
        const stored = mapKeyChild({ value, mapper, deep, clones });
        writeOwnProperty({
            functionName: "mapKeys",
            target: result,
            key: mapper(key, value, source),
            value: stored,
            prototypeKeys: "skip",
        });
    }

    return result;
}

/**
 * Maps `value` when it is a nested container and `deep` is true.
 *
 * @param clones - Containers already mapped during this call.
 */
function mapKeyChild({
    value,
    mapper,
    deep,
    clones,
}: {
    value: unknown;
    mapper: KeyMapperType;
    deep: boolean;
    clones: WeakMap<object, object>;
}): unknown {
    if (!deep) return value;
    if (isPlainObjectValue(value) || Array.isArray(value)) {
        return mapKeyContainer({ source: value, mapper, deep, clones });
    }

    return value;
}
