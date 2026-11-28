import type { DurationType } from "../types/duration.type.js";
import { isDurationValue } from "../utils/duration.util.js";

/**
 * Reports whether a value is a duration.
 *
 * Known fields must be finite numbers and share one sign. The empty object
 * is a zero duration. A fraction is allowed only on the smallest non-zero
 * clock field. The function does not throw.
 *
 * @example
 * isValidDuration({ hours: 1, minutes: 30 }); // true
 */
export function isValidDuration(value: unknown): value is DurationType {
    return isDurationValue(value);
}
