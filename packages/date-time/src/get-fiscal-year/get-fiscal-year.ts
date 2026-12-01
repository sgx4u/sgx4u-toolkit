import { readDateInput } from "../utils/date-input.util.js";
import { fiscalYearOf, readFiscalSettings } from "../utils/fiscal.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { GetFiscalYearArgumentsType } from "./get-fiscal-year.type.js";

/**
 * Returns the fiscal year label for a date.
 *
 * With a start month of April and the default `"end-year"` label, 1 April
 * 2026 through 31 March 2027 is fiscal year 2027. `"start-year"` labels
 * that span 2026. A start month of January matches the calendar year.
 *
 * @returns The fiscal year number, or `undefined` when `date` is not usable.
 * @throws {@link TypeError} When `fiscalYearStartMonth` is missing.
 * @throws {@link RangeError} When the start month or `timeZone` is not usable.
 * @example
 * getFiscalYear({ date: "2026-04-01T00:00:00Z", fiscalYearStartMonth: 4, timeZone: "UTC" }); // 2027
 */
export function getFiscalYear(
    getFiscalYearArguments: GetFiscalYearArgumentsType,
): number | undefined {
    const settings = readFiscalSettings({
        options: getFiscalYearArguments,
        functionName: "getFiscalYear",
    });
    const timeZone = resolveTimeZone({
        functionName: "getFiscalYear",
        timeZone: getFiscalYearArguments.timeZone,
    });
    const instant = readDateInput({
        functionName: "getFiscalYear",
        value: getFiscalYearArguments.date,
        timeZone,
    });
    if (instant === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone,
    });
    return fiscalYearOf({ date: parts, settings });
}
