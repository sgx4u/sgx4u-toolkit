import {
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { DefaultsArgumentsType } from "./defaults.type.js";

/**
 * Fills missing and `undefined` keys on a shallow copy.
 *
 * `object` wins. Each defaults object then fills keys that are still missing
 * or `undefined`. A present `null`, `0`, or `""` stays. Nested objects are
 * not merged; a present object is kept by reference. The result is always a
 * new dictionary, including when `object` is an array. Dangerous keys are
 * skipped. The inputs are not mutated.
 *
 * An array `defaults` is a list of sources. A single object is one source.
 *
 * @returns A new object, or `undefined` when `object` is not object-like or `defaults` is neither object-like nor an array.
 */
export function defaults(
    defaultsArguments: DefaultsArgumentsType,
): Record<string, unknown> | undefined {
    if (
        !isObjectLikeValue(defaultsArguments) ||
        !isObjectLikeValue(defaultsArguments.object)
    ) {
        return undefined;
    }

    const sources = listDefaultSources(defaultsArguments.defaults);
    if (sources === undefined) return undefined;

    const result: Record<string, unknown> = {};
    copyEnumerableKeys({ target: result, source: defaultsArguments.object });
    for (const source of sources) {
        if (!isObjectLikeValue(source)) {
            continue;
        }

        fillMissingKeys({ target: result, source });
    }

    return result;
}

/**
 * Reads `defaults` as one object or a list of objects.
 *
 * @returns The sources, or `undefined` when `value` cannot be a source list.
 */
function listDefaultSources(value: unknown): readonly unknown[] | undefined {
    if (Array.isArray(value)) return value;
    if (isObjectLikeValue(value)) return [value];

    return undefined;
}

/**
 * Copies own enumerable string keys, including keys whose value is `undefined`.
 *
 * @param target - The object that receives the keys. It is mutated.
 * @param source - The object whose keys are copied. It is not mutated.
 */
function copyEnumerableKeys({
    target,
    source,
}: {
    target: Record<string, unknown>;
    source: object;
}): void {
    for (const key of Object.keys(source)) {
        writeOwnProperty({
            functionName: "defaults",
            target,
            key,
            value: readOwnProperty({ value: source, key }),
            prototypeKeys: "skip",
        });
    }
}

/**
 * Writes keys that are missing or `undefined` on `target`.
 *
 * @param target - The object being filled. It is mutated.
 * @param source - One defaults object. It is not mutated.
 */
function fillMissingKeys({
    target,
    source,
}: {
    target: Record<string, unknown>;
    source: object;
}): void {
    for (const key of Object.keys(source)) {
        if (Object.hasOwn(target, key) && target[key] !== undefined) {
            continue;
        }

        writeOwnProperty({
            functionName: "defaults",
            target,
            key,
            value: readOwnProperty({ value: source, key }),
            prototypeKeys: "skip",
        });
    }
}
