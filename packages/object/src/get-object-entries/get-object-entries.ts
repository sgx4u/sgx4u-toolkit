import type { ObjectEntriesType } from "../types/deep.type.js";
import type { ObjectKeyListArgumentsType } from "../get-object-keys/get-object-keys.type.js";
import { keysOf, resolveKeyList } from "../utils/object-keys.util.js";

/**
 * Lists `[key, value]` pairs for an object's selected keys.
 *
 * The argument shape matches `getObjectKeys`. The input is not mutated.
 * A non-object returns `undefined`.
 *
 * @param object - An object, or the options object.
 * @returns The entries, or `undefined` when the value is not object-like.
 */
export function getObjectEntries<Source extends object>(
    object: Source,
): ObjectEntriesType<Source>;
export function getObjectEntries(
    getObjectEntriesArguments: ObjectKeyListArgumentsType,
): Array<[PropertyKey, unknown]> | undefined;
/**
 * @param objectOrArguments - An object or the options object.
 */
export function getObjectEntries(
    objectOrArguments: unknown,
): Array<[PropertyKey, unknown]> | undefined {
    const resolved = resolveKeyList(objectOrArguments);
    if (resolved === undefined) return undefined;

    const keys = keysOf({
        value: resolved.object,
        includeSymbols: resolved.includeSymbols === true,
        includeNonEnumerable: resolved.includeNonEnumerable === true,
    });
    if (
        keys === undefined ||
        typeof resolved.object !== "object" ||
        resolved.object === null
    ) {
        return undefined;
    }

    const source = resolved.object as Record<PropertyKey, unknown>;
    return keys.map((key) => [key, source[key]]);
}
