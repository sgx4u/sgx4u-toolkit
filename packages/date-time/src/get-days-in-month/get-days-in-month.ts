import { daysInGregorianMonth } from "../utils/gregorian.util.js";
import type { GetDaysInMonthArgumentsType } from "./get-days-in-month.type.js";

/**
 * Returns the number of days in a Gregorian month.
 *
 * February has 29 days in a leap year and 28 otherwise. `month` is `1`
 * for January through `12` for December.
 *
 * @returns `28`, `29`, `30`, or `31`, or `undefined` when `year` or `month` is not usable.
 * @example
 * getDaysInMonth({ year: 2024, month: 2 }); // 29
 */
export function getDaysInMonth({
    year,
    month,
}: GetDaysInMonthArgumentsType): 28 | 29 | 30 | 31 | undefined {
    if (typeof year !== "number" || !Number.isInteger(year)) return undefined;
    if (typeof month !== "number" || !Number.isInteger(month)) return undefined;
    if (month < 1 || month > 12) return undefined;

    return daysInGregorianMonth({ year, month }) as 28 | 29 | 30 | 31;
}
