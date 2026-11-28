import { isWeakSetValue } from "../utils/value-kind.util.js";

/**
 * Reports whether `value` is a `WeakSet`.
 *
 * The check uses the `[object WeakSet]` tag, so a `WeakSet` from another
 * realm returns `true`. The function does not throw.
 */
export function isWeakSet(value: unknown): value is WeakSet<object> {
    return isWeakSetValue(value);
}
