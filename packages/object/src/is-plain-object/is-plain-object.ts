import type { PlainObjectType } from "../types/plain-object.type.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";

/**
 * Reports whether `value` is a plain object.
 *
 * True for an object created by `Object`, `Object.create(null)`, or the
 * equivalent constructor in another realm. False for arrays, dates, maps,
 * functions, class instances, and primitives. The check does not require this
 * realm's `Object.prototype`. It does not throw.
 */
export function isPlainObject(value: unknown): value is PlainObjectType {
    return isPlainObjectValue(value);
}
