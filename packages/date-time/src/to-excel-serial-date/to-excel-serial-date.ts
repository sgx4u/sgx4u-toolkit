import { readDateInput } from "../utils/date-input.util.js";
import { rangeError } from "../utils/error.util.js";
import { serialFromParts } from "../utils/excel.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { ToExcelSerialDateArgumentsType } from "./to-excel-serial-date.type.js";

/**
 * Returns the spreadsheet serial number of a date.
 *
 * The integer is the calendar day in `timeZone` and the fraction is the
 * time of day. The 1900 system never returns 60 and returns 61 for
 * 1900-03-01. A date before the epoch throws.
 *
 * @returns The serial number, or `undefined` when `date` is not a real date.
 * @throws {@link RangeError} When the date is before the epoch, `dateSystem` is not 1900 or 1904, or `timeZone` is invalid.
 * @example
 * toExcelSerialDate({ date: "1900-03-01T00:00:00Z", timeZone: "UTC" }); // 61
 */
export function toExcelSerialDate({
    date,
    timeZone,
    dateSystem: dateSystemInput,
}: ToExcelSerialDateArgumentsType): number | undefined {
    const dateSystem = readDateSystem(dateSystemInput);
    const zone = resolveTimeZone({
        functionName: "toExcelSerialDate",
        timeZone,
    });
    const resolved = readDateInput({
        functionName: "toExcelSerialDate",
        value: date,
        timeZone: zone,
    });
    if (resolved === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: resolved.getTime(),
        timeZone: zone,
    });
    const serial = serialFromParts({ parts, dateSystem });
    if (dateSystem === 1900 && serial < 1) {
        throw rangeError({
            functionName: "toExcelSerialDate",
            argumentName: "date",
            requirement: "a date on or after 1900-01-01",
            value: date,
        });
    }

    if (dateSystem === 1904 && serial < 0) {
        throw rangeError({
            functionName: "toExcelSerialDate",
            argumentName: "date",
            requirement: "a date on or after 1904-01-01",
            value: date,
        });
    }

    return serial;
}

/**
 * @returns `1900` when the option is omitted.
 * @throws {@link RangeError} When the value is not `1900` or `1904`.
 */
export function readDateSystem(value: 1900 | 1904 | undefined): 1900 | 1904 {
    if (value === undefined) return 1900;
    if (value !== 1900 && value !== 1904) {
        throw rangeError({
            functionName: "toExcelSerialDate",
            argumentName: "dateSystem",
            requirement: "1900 or 1904",
            value,
        });
    }

    return value;
}
