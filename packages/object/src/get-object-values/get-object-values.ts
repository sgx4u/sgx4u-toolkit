import { keysOf, resolveKeyList } from "../utils/object-keys.util.js";
import type { ObjectKeyListArgumentsType } from "../get-object-keys/get-object-keys.type.js";

/**
 * Lists the values of an object's selected keys.
 *
 * The argument shape matches `getObjectKeys`. Values stay in key order.
 * The input is not mutated. A non-object returns `undefined`.
 *
 * @param object - An object, or the options object.
 * @returns The values, or `undefined` when the value is not object-like.
 */
export function getObjectValues(object: unknown): unknown[] | undefined;
export function getObjectValues(
    getObjectValuesArguments: ObjectKeyListArgumentsType,
): unknown[] | undefined;
/**
 * @param objectOrArguments - An object or the options object.
 */
export function getObjectValues(
    objectOrArguments: unknown,
): unknown[] | undefined {
    const resolved = resolveKeyList(objectOrArguments);
    if (resolved === undefined) return undefined;

    const keys = keysOf({
        value: resolved.object,
        includeSymbols: resolved.includeSymbols === true,
        includeNonEnumerable: resolved.includeNonEnumerable === true,
    });
    if (keys === undefined || !isRecord(resolved.object)) return undefined;

    const source = resolved.object;
    return keys.map((key) => source[key]);
}

/**
 * Whether `value` can be indexed by a property key.
 *
 * @returns `true` when `value` is a non-null object.
 */
function isRecord(value: unknown): value is Record<PropertyKey, unknown> {
    return typeof value === "object" && value !== null;
}
