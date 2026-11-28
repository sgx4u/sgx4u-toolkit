import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { HasKeyArgumentsType } from "./has-key.type.js";

/**
 * Reports whether `object` has `key`.
 *
 * Own properties are checked with `Object.hasOwn`. Inherited properties are
 * checked with `in` only when `inherited` is true. `null` returns `false`
 * instead of throwing.
 */
export function hasKey(hasKeyArguments: HasKeyArgumentsType): boolean {
    if (!isObjectLikeValue(hasKeyArguments.object)) return false;
    if (hasKeyArguments.inherited === true)
        return hasKeyArguments.key in hasKeyArguments.object;

    return Object.hasOwn(hasKeyArguments.object, hasKeyArguments.key);
}
