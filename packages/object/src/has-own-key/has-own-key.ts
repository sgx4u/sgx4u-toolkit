import { readArgumentRecord } from "../utils/argument-record.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { HasOwnKeyArgumentsType } from "./has-own-key.type.js";

/**
 * Reports whether `object` has `key` as an own property.
 *
 * Uses `Object.hasOwn`. `null`, primitives, and functions return `false`
 * instead of throwing.
 *
 * A missing or non-object arguments value returns `false`.
 */
export function hasOwnKey(hasOwnKeyArguments: HasOwnKeyArgumentsType): boolean {
    const resolved =
        readArgumentRecord<HasOwnKeyArgumentsType>(hasOwnKeyArguments);
    if (resolved === undefined) return false;

    if (!isObjectLikeValue(resolved.object)) return false;

    return Object.hasOwn(resolved.object, resolved.key);
}
