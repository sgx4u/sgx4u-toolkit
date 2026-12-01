import { readDateInput } from "../utils/date-input.util.js";
import { fiscalQuarterOf, readFiscalSettings } from "../utils/fiscal.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { GetFiscalQuarterArgumentsType } from "./get-fiscal-quarter.type.js";

/**
 * Returns the quarter inside the fiscal year, from 1 through 4.
 *
 * The first quarter starts on `fiscalYearStartMonth`.
 *
 * @returns `1`, `2`, `3`, or `4`, or `undefined` when `date` is not usable.
 * @throws {@link TypeError} When `fiscalYearStartMonth` is missing.
 * @throws {@link RangeError} When the start month or `timeZone` is not usable.
 * @example
 * getFiscalQuarter({ date: "2026-04-01T00:00:00Z", fiscalYearStartMonth: 4, timeZone: "UTC" }); // 1
 */
export function getFiscalQuarter(
    getFiscalQuarterArguments: GetFiscalQuarterArgumentsType,
): 1 | 2 | 3 | 4 | undefined {
    const settings = readFiscalSettings({
        options: getFiscalQuarterArguments,
        functionName: "getFiscalQuarter",
    });
    const timeZone = resolveTimeZone({
        functionName: "getFiscalQuarter",
        timeZone: getFiscalQuarterArguments.timeZone,
    });
    const instant = readDateInput({
        functionName: "getFiscalQuarter",
        value: getFiscalQuarterArguments.date,
        timeZone,
    });
    if (instant === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone,
    });
    return fiscalQuarterOf({ date: parts, settings });
}
