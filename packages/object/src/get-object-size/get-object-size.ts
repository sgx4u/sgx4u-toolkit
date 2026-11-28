import { readParameterRecord } from "../utils/parameter-record.util.js";
import { listObjectKeys } from "../utils/object-keys.util.js";
import {
    isObjectLikeValue,
    isPlainObjectValue,
} from "../utils/value-kind.util.js";
import type { GetObjectSizeArgumentsType } from "./get-object-size.type.js";

const sizeFields = ["object", "deep", "includeSymbols"] as const;

/**
 * Counts own enumerable keys.
 *
 * Pass an object for a shallow string-key count. Pass
 * `{ object, deep, includeSymbols }` to include nested plain objects and
 * arrays, or symbol keys. Nested nodes are counted once. A non-object
 * returns `undefined`.
 *
 * @param object - An object, or the options object.
 */
export function getObjectSize(object: unknown): number | undefined;
export function getObjectSize(
    getObjectSizeArguments: GetObjectSizeArgumentsType,
): number | undefined;
/**
 * @param objectOrArguments - An object or the options object.
 */
export function getObjectSize(objectOrArguments: unknown): number | undefined {
    const resolved = resolveSize(objectOrArguments);
    if (!isObjectLikeValue(resolved.object)) return undefined;

    return countKeys({
        value: resolved.object,
        deep: resolved.deep === true,
        includeSymbols: resolved.includeSymbols === true,
        seen: new Set(),
    });
}

/**
 * Reads the size argument.
 *
 * @param objectOrArguments - An object or the options object.
 * @returns A normalized parameter object. The object field may still be a non-object.
 */
function resolveSize(objectOrArguments: unknown): GetObjectSizeArgumentsType {
    const record = readParameterRecord({
        value: objectOrArguments,
        requiredKey: "object",
        allowedKeys: sizeFields,
    });
    if (record !== undefined) {
        return {
            deep: record.deep === true,
            includeSymbols: record.includeSymbols === true,
            object: record.object,
        };
    }

    return { object: objectOrArguments };
}

/**
 * Counts keys at `value` and, when requested, inside nested containers.
 *
 * @param seen - Objects already counted.
 */
function countKeys({
    value,
    deep,
    includeSymbols,
    seen,
}: {
    value: object;
    deep: boolean;
    includeSymbols: boolean;
    seen: Set<object>;
}): number {
    if (seen.has(value)) return 0;

    seen.add(value);
    const keys = listObjectKeys({
        object: value,
        includeSymbols,
        includeNonEnumerable: false,
    });
    let count = keys.length;
    if (!deep) return count;

    const children = Array.isArray(value)
        ? value
        : isPlainObjectValue(value)
          ? Object.values(value)
          : [];
    for (const child of children) {
        if (isPlainObjectValue(child) || Array.isArray(child)) {
            count += countKeys({
                value: child,
                deep: true,
                includeSymbols,
                seen,
            });
        }
    }

    return count;
}
