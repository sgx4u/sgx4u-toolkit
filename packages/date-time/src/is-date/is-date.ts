import { isDateValue } from "../utils/date-value.util.js";

/**
 * Reports whether `value` is a `Date` object.
 *
 * A `Date` from another realm counts. An Invalid Date counts too; use
 * `isValidDate` when the instant has to be real. The function does not
 * throw.
 *
 * @example
 * isDate(new Date(0)); // true
 */
export function isDate(value: unknown): value is Date {
    return isDateValue(value);
}
