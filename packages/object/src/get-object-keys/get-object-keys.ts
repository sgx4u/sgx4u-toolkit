import type { ObjectKeysType } from "../types/deep.type.js";
import { keysOf, resolveKeyList } from "../utils/object-keys.util.js";
import type { ObjectKeyListParamsType } from "./get-object-keys.type.js";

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
export function getObjectKeys<T extends object>(object: T): ObjectKeysType<T>;
export function getObjectKeys(
    params: ObjectKeyListParamsType,
): PropertyKey[] | undefined;
/**
 * @param object - A value that is not known to be an object.
 */
export function getObjectKeys(object: unknown): string[] | undefined;
/**
 * @param objectOrParams - An object or the options object.
 */
export function getObjectKeys(
    objectOrParams: unknown,
): PropertyKey[] | undefined {
    const resolved = resolveKeyList(objectOrParams);
    if (resolved === undefined) return undefined;
    const includeSymbols = resolved.includeSymbols === true;
    const includeNonEnumerable = resolved.includeNonEnumerable === true;
    return keysOf({
        value: resolved.object,
        includeSymbols,
        includeNonEnumerable,
    });
}
