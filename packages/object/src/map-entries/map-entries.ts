import type {
    EntryMapperType,
    MapEntriesArgumentsType,
} from "./map-entries.type.js";
import { formatExpectedError } from "@sgx4u/internal";
import { assertFunction } from "../utils/describe-received.util.js";

import {
    createDictionary,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";

const mapEntryFields = ["object", "mapper", "deep"] as const;

/**
 * Returned by a `mapEntries` mapper to drop that entry.
 *
 * The symbol is unique, so a mapped value that happens to be some other
 * symbol is kept.
 */
export const mapSkip: unique symbol = Symbol("mapSkip");

/**
 * Copies a plain object with entries replaced by `mapper`.
 *
 * `mapper` is called as `mapper(key, value, object)` and returns
 * `[newKey, newValue]` or `mapSkip`. When `deep` is true, nested plain
 * objects and objects inside arrays are mapped first, and that mapped
 * container is the `value` argument. A repeated reference stays shared. A
 * cycle points at the new object. Returning `mapSkip`, or a dangerous key,
 * drops the entry. When two entries share a key, the later one wins. The
 * input is not mutated. `null`, primitives, and arrays return `undefined`.
 *
 * @throws {@link TypeError} When `mapper` is not a function, or when it returns neither a pair nor `mapSkip`.
 */
export function mapEntries(
    mapEntriesArguments: MapEntriesArgumentsType,
): Record<string, unknown> | undefined {
    if (
        !readParameterRecord({
            value: mapEntriesArguments,
            requiredKey: "object",
            allowedKeys: mapEntryFields,
        })
    )
        return undefined;
    assertFunction({
        functionName: "mapEntries",
        value: mapEntriesArguments.mapper,
        name: "mapper",
    });
    if (!isPlainObjectValue(mapEntriesArguments.object)) return undefined;

    return mapEntryContainer({
        source: mapEntriesArguments.object,
        mapper: mapEntriesArguments.mapper as EntryMapperType,
        deep: mapEntriesArguments.deep === true,
        clones: new WeakMap(),
    }) as Record<string, unknown>;
}

/**
 * Maps entries of one plain object or copies one array.
 *
 * @param clones - Containers already mapped during this call.
 */
function mapEntryContainer({
    source,
    mapper,
    deep,
    clones,
}: {
    source: object;
    mapper: EntryMapperType;
    deep: boolean;
    clones: WeakMap<object, object>;
}): object {
    const cached = clones.get(source);
    if (cached !== undefined) return cached;
    if (Array.isArray(source)) {
        return mapEntryArray({ source, mapper, deep, clones });
    }

    return mapEntryObject({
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
function mapEntryArray({
    source,
    mapper,
    deep,
    clones,
}: {
    source: readonly unknown[];
    mapper: EntryMapperType;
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
        copy[index] = mapEntryChild({
            value: source[index],
            mapper,
            deep,
            clones,
        });
    }

    return copy;
}

/**
 * Copies a plain object and replaces each entry.
 *
 * @param clones - Containers already mapped during this call.
 * @returns A new dictionary. A null-prototype source stays null-prototype.
 * @throws {@link TypeError} When `mapper` returns neither a pair nor `mapSkip`.
 */
function mapEntryObject({
    source,
    mapper,
    deep,
    clones,
}: {
    source: Record<string, unknown>;
    mapper: EntryMapperType;
    deep: boolean;
    clones: WeakMap<object, object>;
}): Record<string, unknown> {
    const result = createDictionary(source);
    clones.set(source, result);

    for (const key of Object.keys(source)) {
        const prepared = mapEntryChild({
            value: source[key],
            mapper,
            deep,
            clones,
        });
        writeMappedEntry({ result, mapped: mapper(key, prepared, source) });
    }

    return result;
}

/**
 * Maps `value` when it is a nested container and `deep` is true.
 *
 * @param clones - Containers already mapped during this call.
 * @returns The value passed to the parent mapper, or stored in an array.
 */
function mapEntryChild({
    value,
    mapper,
    deep,
    clones,
}: {
    value: unknown;
    mapper: EntryMapperType;
    deep: boolean;
    clones: WeakMap<object, object>;
}): unknown {
    if (!deep) return value;
    if (isPlainObjectValue(value) || Array.isArray(value)) {
        return mapEntryContainer({ source: value, mapper, deep, clones });
    }

    return value;
}

/**
 * Writes one mapper result, or drops it.
 *
 * @param result - The dictionary being built. It is mutated.
 * @throws {@link TypeError} When `mapped` is neither a pair nor `mapSkip`.
 */
function writeMappedEntry({
    result,
    mapped,
}: {
    result: object;
    mapped: unknown;
}): void {
    if (mapped === mapSkip) return;
    if (!isMappedPair(mapped)) {
        throw new TypeError(
            formatExpectedError(
                "mapEntries",
                "mapper",
                "a function that returns a [key, value] pair or mapSkip",
                mapped,
            ),
        );
    }

    const key = mapped[0];
    writeOwnProperty({
        functionName: "mapEntries",
        target: result,
        key,
        value: mapped[1],
        prototypeKeys: "skip",
    });
}

/**
 * Whether `value` is a `[key, value]` pair.
 *
 * @returns `true` when the first element is a property key and a second element exists.
 */
function isMappedPair(
    value: unknown,
): value is readonly [PropertyKey, unknown] {
    if (!Array.isArray(value) || value.length < 2) return false;

    const key = value[0];
    return (
        typeof key === "string" ||
        typeof key === "number" ||
        typeof key === "symbol"
    );
}
