import { writeOwnProperty } from "../utils/dangerous-key.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type {
    ZipObjectArgumentsType,
    ZippedObjectType,
} from "./zip-object.type.js";

/**
 * Builds an object by pairing keys and values at the same index.
 *
 * Extra keys are set to `undefined`. Extra values are ignored. When `values`
 * is not an array, every key is set to `undefined`. Dangerous keys are
 * skipped. The inputs are not mutated.
 *
 * @returns The new object, or `undefined` when `keys` is not an array.
 */
export function zipObject(
    zipObjectArguments: ZipObjectArgumentsType,
): ZippedObjectType | undefined {
    if (
        !isObjectLikeValue(zipObjectArguments) ||
        !Array.isArray(zipObjectArguments.keys)
    ) {
        return undefined;
    }

    const values = Array.isArray(zipObjectArguments.values)
        ? zipObjectArguments.values
        : undefined;
    const result: ZippedObjectType = {};
    for (let index = 0; index < zipObjectArguments.keys.length; index += 1) {
        const key = propertyKey(zipObjectArguments.keys[index]);
        if (key === undefined) {
            continue;
        }

        writeOwnProperty({
            functionName: "zipObject",
            target: result,
            key,
            value: valueAt({ values, index }),
            prototypeKeys: "skip",
        });
    }

    return result;
}

/**
 * Reads a key entry when it can be a property name.
 *
 * @returns The property name, or `undefined` when the entry cannot be one.
 */
function propertyKey(value: unknown): PropertyKey | undefined {
    if (
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "symbol"
    ) {
        return value;
    }

    return undefined;
}

/**
 * Reads the value paired with a key.
 *
 * A missing `values` array, a short array, and a hole all mean `undefined`.
 *
 * @returns The paired value, or `undefined` when there is none.
 */
function valueAt({
    values,
    index,
}: {
    values: readonly unknown[] | undefined;
    index: number;
}): unknown {
    if (values === undefined || !Object.hasOwn(values, index)) return undefined;

    return values[index];
}
