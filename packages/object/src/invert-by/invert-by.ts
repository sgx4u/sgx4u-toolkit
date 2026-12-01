import type {
    InvertByIterateeType,
    InvertByArgumentsType,
} from "./invert-by.type.js";
import { assertFunction } from "../utils/describe-received.util.js";
import {
    createDictionary,
    isDangerousKey,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";

const invertByFields = ["object", "iteratee"] as const;

/**
 * Groups the keys of a plain object by an iteratee.
 *
 * The argument is `{ object, iteratee }`. Each own enumerable string key is
 * placed in the array for `String(iteratee(value, key, object))`. The first
 * time a group appears sets its position. Keys inside a group stay in
 * enumeration order. When `iteratee` is omitted, the group is `String(value)`.
 * A group named `"__proto__"`, `"prototype"`, or `"constructor"` is skipped.
 * The input is not mutated. `null`, primitives, and arrays return `undefined`.
 *
 * @throws {@link TypeError} When `iteratee` is present and is not a function.
 */
export function invertBy(
    invertByArguments: InvertByArgumentsType,
): Record<string, string[]> | undefined {
    if (
        !readParameterRecord({
            value: invertByArguments,
            requiredKey: "object",
            allowedKeys: invertByFields,
        })
    )
        return undefined;
    const iteratee = readIteratee(invertByArguments);
    if (!isPlainObjectValue(invertByArguments.object)) return undefined;

    return groupKeys({ source: invertByArguments.object, iteratee });
}

/**
 * Reads `iteratee` when the caller supplied one.
 *
 * @returns The iteratee, or `undefined` when the caller omitted it.
 * @throws {@link TypeError} When `iteratee` is present and is not a function.
 */
function readIteratee(
    invertByArguments: Record<string, unknown>,
): InvertByIterateeType | undefined {
    if (!Object.hasOwn(invertByArguments, "iteratee")) return undefined;

    assertFunction({
        functionName: "invertBy",
        value: invertByArguments.iteratee,
        name: "iteratee",
    });
    return invertByArguments.iteratee as InvertByIterateeType;
}

/**
 * Groups the keys of `source`.
 *
 * @param iteratee - The group function, or `undefined` to stringify each value.
 * @returns The groups. A null-prototype source stays null-prototype.
 */
function groupKeys({
    source,
    iteratee,
}: {
    source: Record<string, unknown>;
    iteratee: InvertByIterateeType | undefined;
}): Record<string, string[]> {
    const result = createDictionary(source);
    for (const key of Object.keys(source)) {
        const value = source[key];
        const group = String(
            iteratee === undefined ? value : iteratee(value, key, source),
        );
        if (isDangerousKey(group)) {
            continue;
        }

        appendKey({ result, group, key });
    }

    return result as Record<string, string[]>;
}

/**
 * Appends `key` to the group array at `group`.
 *
 * @param result - The group object. It is mutated.
 */
function appendKey({
    result,
    group,
    key,
}: {
    result: object;
    group: string;
    key: string;
}): void {
    const existing = readOwnProperty({ value: result, key: group });
    if (Array.isArray(existing)) {
        existing.push(key);
        return;
    }

    writeOwnProperty({
        functionName: "invertBy",
        target: result,
        key: group,
        value: [key],
        prototypeKeys: "skip",
    });
}
