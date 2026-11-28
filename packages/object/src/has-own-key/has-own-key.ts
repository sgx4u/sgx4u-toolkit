import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { HasOwnKeyParamsType } from "./has-own-key.type.js";

/**
 * Reports whether `object` has `key` as an own property.
 *
 * Uses `Object.hasOwn`. `null`, primitives, and functions return `false`
 * instead of throwing.
 */
export function hasOwnKey(params: HasOwnKeyParamsType): boolean {
    if (!isObjectLikeValue(params.object)) return false;
    return Object.hasOwn(params.object, params.key);
}
