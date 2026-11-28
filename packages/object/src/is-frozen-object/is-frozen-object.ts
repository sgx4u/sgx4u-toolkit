import { isObjectLikeValue } from "../utils/value-kind.util.js";

/**
 * Reports whether `value` is a frozen object.
 *
 * Uses `Object.isFrozen`. Primitives, `null`, and functions return `false`.
 * The function does not throw.
 */
export function isFrozenObject(value: unknown): boolean {
    return isObjectLikeValue(value) && Object.isFrozen(value);
}
