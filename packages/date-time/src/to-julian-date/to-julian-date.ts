import type { DateInputType } from "../types/date-input.type.js";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import { readDateInput } from "../utils/date-input.util.js";

/**
 * Returns the astronomical Julian Date of an instant.
 *
 * The conversion is `unixMilliseconds / 86400000 + 2440587.5`.
 *
 * @returns The Julian Date, or `undefined` when `date` is not a real date.
 * @example
 * toJulianDate(0); // 2440587.5
 */
export function toJulianDate(date: DateInputType): number | undefined {
    const resolved = readDateInput({
        functionName: "toJulianDate",
        value: date,
    });
    if (resolved === undefined) return undefined;

    return resolved.getTime() / MILLISECONDS_PER_DAY + 2_440_587.5;
}
