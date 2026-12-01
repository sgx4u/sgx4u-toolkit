import type {
    MapValuesArgumentsType,
    ValueMapperType,
} from "./map-values.type.js";
import { assertFunction } from "../utils/describe-received.util.js";
import {
    createDictionary,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";

const mapValueFields = ["object", "mapper", "deep"] as const;

/**
 * Copies a plain object with values replaced by `mapper`.
 *
 * `mapper` is called as `mapper(value, key, object)`. When `deep` is true,
 * nested plain objects and objects inside arrays are mapped before the parent
 * mapper sees them. A repeated reference stays shared, and a cycle points at
 * the new object. Dangerous keys on the source are skipped. The input is not
 * mutated. `null`, primitives, and arrays return `undefined`.
 *
 * @throws {@link TypeError} When `mapper` is not a function.
 */
export function mapValues(
    mapValuesArguments: MapValuesArgumentsType,
): Record<string, unknown> | undefined {
    if (
        !readParameterRecord({
            value: mapValuesArguments,
            requiredKey: "object",
            allowedKeys: mapValueFields,
        })
    )
        return undefined;
    assertFunction({
        functionName: "mapValues",
        value: mapValuesArguments.mapper,
        name: "mapper",
    });
    if (!isPlainObjectValue(mapValuesArguments.object)) return undefined;

    return mapValueContainer({
        source: mapValuesArguments.object,
        mapper: mapValuesArguments.mapper as ValueMapperType,
        deep: mapValuesArguments.deep === true,
        clones: new WeakMap(),
    }) as Record<string, unknown>;
}

/**
 * Maps values of one plain object or copies one array.
 *
 * @param clones - Containers already mapped during this call.
 */
function mapValueContainer({
    source,
    mapper,
    deep,
    clones,
}: {
    source: object;
    mapper: ValueMapperType;
    deep: boolean;
    clones: WeakMap<object, object>;
}): object {
    const cached = clones.get(source);
    if (cached !== undefined) return cached;
    if (Array.isArray(source)) {
        return mapValueArray({ source, mapper, deep, clones });
    }

    return mapValueObject({
        source: source as Record<string, unknown>,
        mapper,
        deep,
        clones,
    });
}

/**
 * Copies an array, mapping plain objects inside it when `deep` is true.
 *
 * Array elements are not passed to `mapper`. Objects inside the array are.
 *
 * @param clones - Containers already mapped during this call.
 * @returns A new array of the same length. Holes stay holes.
 */
function mapValueArray({
    source,
    mapper,
    deep,
    clones,
}: {
    source: readonly unknown[];
    mapper: ValueMapperType;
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
        copy[index] = mapValueChild({
            value: source[index],
            mapper,
            deep,
            clones,
        });
    }

    return copy;
}

/**
 * Copies a plain object and runs `mapper` on each stored value.
 *
 * @param clones - Containers already mapped during this call.
 * @returns A new dictionary. A null-prototype source stays null-prototype.
 */
function mapValueObject({
    source,
    mapper,
    deep,
    clones,
}: {
    source: Record<string, unknown>;
    mapper: ValueMapperType;
    deep: boolean;
    clones: WeakMap<object, object>;
}): Record<string, unknown> {
    const result = createDictionary(source);
    clones.set(source, result);

    for (const key of Object.keys(source)) {
        const prepared = mapValueChild({
            value: source[key],
            mapper,
            deep,
            clones,
        });
        writeOwnProperty({
            functionName: "mapValues",
            target: result,
            key,
            value: mapper(prepared, key, source),
            prototypeKeys: "skip",
        });
    }

    return result;
}

/**
 * Maps `value` when it is a nested container and `deep` is true.
 *
 * @param clones - Containers already mapped during this call.
 * @returns The value passed to the parent mapper, or stored in an array.
 */
function mapValueChild({
    value,
    mapper,
    deep,
    clones,
}: {
    value: unknown;
    mapper: ValueMapperType;
    deep: boolean;
    clones: WeakMap<object, object>;
}): unknown {
    if (!deep) return value;
    if (isPlainObjectValue(value) || Array.isArray(value)) {
        return mapValueContainer({ source: value, mapper, deep, clones });
    }

    return value;
}
