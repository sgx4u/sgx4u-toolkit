import type { ObjectKeysType } from "../types/deep.type.js";
import { keysOf, resolveKeyList } from "../utils/object-keys.util.js";
import type { ObjectKeyListArgumentsType } from "./get-object-keys.type.js";

/**
 * Lists the keys of an object.
 *
 * Pass an object to list its own enumerable string keys. Pass
 * `{ object, includeSymbols, includeNonEnumerable }` to change the filter.
 * An options object is recognized when its own string keys are a subset of
 * those three names and it owns `object`. `null` and primitives return
 * `undefined`. The input is not mutated.
 *
 * @param object - An object, or the options object.
 */
export function getObjectKeys<Source extends object>(
    object: Source,
): ObjectKeysType<Source>;
export function getObjectKeys(
    getObjectKeysArguments: ObjectKeyListArgumentsType,
): PropertyKey[] | undefined;
/**
 * @param object - A value that is not known to be an object.
 */
export function getObjectKeys(object: unknown): string[] | undefined;
/**
 * @param objectOrArguments - An object or the options object.
 */
export function getObjectKeys(
    objectOrArguments: unknown,
): PropertyKey[] | undefined {
    const resolved = resolveKeyList(objectOrArguments);
    if (resolved === undefined) return undefined;

    const includeSymbols = resolved.includeSymbols === true;
    const includeNonEnumerable = resolved.includeNonEnumerable === true;
    return keysOf({
        value: resolved.object,
        includeSymbols,
        includeNonEnumerable,
    });
}
