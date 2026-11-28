import { isSetValue } from "../utils/value-kind.util.js";

/**
 * Reports whether `value` is a `Set`.
 *
 * The check uses the `[object Set]` tag, so a `Set` from another realm
 * returns `true`. The function does not throw.
 */
export function isSet(value: unknown): value is Set<unknown> {
    return isSetValue(value);
}
