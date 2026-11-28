import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { HasKeyParamsType } from "./has-key.type.js";

/**
 * Reports whether `object` has `key`.
 *
 * Own properties are checked with `Object.hasOwn`. Inherited properties are
 * checked with `in` only when `inherited` is true. `null` returns `false`
 * instead of throwing.
 */
export function hasKey(params: HasKeyParamsType): boolean {
    if (!isObjectLikeValue(params.object)) return false;
    if (params.inherited === true) return params.key in params.object;
    return Object.hasOwn(params.object, params.key);
}
