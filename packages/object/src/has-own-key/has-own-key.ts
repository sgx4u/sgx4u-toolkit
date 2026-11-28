import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { HasOwnKeyArgumentsType } from "./has-own-key.type.js";

/**
 * Reports whether `object` has `key` as an own property.
 *
 * Uses `Object.hasOwn`. `null`, primitives, and functions return `false`
 * instead of throwing.
 */
export function hasOwnKey(hasOwnKeyArguments: HasOwnKeyArgumentsType): boolean {
    if (!isObjectLikeValue(hasOwnKeyArguments.object)) return false;

    return Object.hasOwn(hasOwnKeyArguments.object, hasOwnKeyArguments.key);
}
