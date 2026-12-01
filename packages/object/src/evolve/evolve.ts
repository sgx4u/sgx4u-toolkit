import { readArgumentRecord } from "../utils/argument-record.util.js";
import {
    createDictionary,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { EvolveArgumentsType } from "./evolve.type.js";

/**
 * Returns a copy of `object` with `transformations` applied by key.
 *
 * A function is called with the value at the same key. A nested plain object
 * evolves that key recursively. Keys that are not listed keep their original
 * references. A missing listed key is skipped. The inputs are not mutated.
 * When nothing changes, the same object is returned.
 *
 * A missing or non-object arguments value returns `undefined`.
 *
 * @returns The evolved object, or `undefined` when `object` is not plain.
 */
export function evolve(
    evolveArguments: EvolveArgumentsType,
): Record<string, unknown> | undefined {
    const resolved = readArgumentRecord<EvolveArgumentsType>(evolveArguments);
    if (resolved === undefined) return undefined;

    if (!isPlainObjectValue(resolved.object)) return undefined;
    if (!isPlainObjectValue(resolved.transformations)) return resolved.object;

    return evolvePlain({
        object: resolved.object,
        transformations: resolved.transformations,
    });
}

/**
 * Evolves one plain object.
 *
 * @param object - The source object. It is not mutated.
 * @returns `object` when every listed key is unchanged, otherwise a new object.
 */
function evolvePlain({
    object,
    transformations,
}: {
    object: Record<string, unknown>;
    transformations: Record<string, unknown>;
}): Record<string, unknown> {
    const result = createDictionary(object);
    let changed = false;
    for (const key of Object.keys(object)) {
        const current = readOwnProperty({ value: object, key });
        const next = evolveProperty({
            current,
            rule: Object.hasOwn(transformations, key)
                ? transformations[key]
                : undefined,
            listed: Object.hasOwn(transformations, key),
        });
        if (!Object.is(next.value, current)) {
            changed = true;
        }

        writeOwnProperty({
            functionName: "evolve",
            target: result,
            key,
            value: next.value,
            prototypeKeys: "keep",
        });
    }

    if (!changed) return object;

    copyEnumerableSymbols({ source: object, target: result });
    return result;
}

/**
 * Applies one rule to one property value.
 *
 * @param rule - The listed rule, when `listed` is true.
 */
function evolveProperty({
    current,
    rule,
    listed,
}: {
    current: unknown;
    rule: unknown;
    listed: boolean;
}): { value: unknown } {
    if (!listed) return { value: current };
    if (typeof rule === "function") {
        const apply = rule as (value: unknown) => unknown;
        return { value: apply(current) };
    }

    if (isPlainObjectValue(rule) && isPlainObjectValue(current)) {
        return {
            value: evolvePlain({ object: current, transformations: rule }),
        };
    }

    return { value: current };
}

/**
 * Copies enumerable symbol keys onto `target`.
 *
 * @param target - The object that receives them. It is mutated.
 */
function copyEnumerableSymbols({
    source,
    target,
}: {
    source: object;
    target: object;
}): void {
    for (const symbol of Object.getOwnPropertySymbols(source)) {
        const descriptor = Object.getOwnPropertyDescriptor(source, symbol);
        if (descriptor?.enumerable === true && "value" in descriptor) {
            writeOwnProperty({
                functionName: "evolve",
                target,
                key: symbol,
                value: descriptor.value,
                prototypeKeys: "keep",
            });
        }
    }
}
