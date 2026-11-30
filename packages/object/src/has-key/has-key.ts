import { readArgumentRecord } from "../utils/argument-record.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { HasKeyArgumentsType } from "./has-key.type.js";

/**
 * Reports whether `object` has `key`.
 *
 * Own properties are checked with `Object.hasOwn`. Inherited properties are
 * checked with `in` only when `inherited` is true. `null` returns `false`
 * instead of throwing.
 *
 * A missing or non-object arguments value returns `false`.
 */
export function hasKey(hasKeyArguments: HasKeyArgumentsType): boolean {
    const resolved = readArgumentRecord<HasKeyArgumentsType>(hasKeyArguments);
    if (resolved === undefined) return false;

    if (!isObjectLikeValue(resolved.object)) return false;
    if (resolved.inherited === true) return resolved.key in resolved.object;

    return Object.hasOwn(resolved.object, resolved.key);
}
