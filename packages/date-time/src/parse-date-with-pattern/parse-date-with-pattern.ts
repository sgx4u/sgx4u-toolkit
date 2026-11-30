import { readDateInput, resolveNow } from "../utils/date-input.util.js";
import { typeError } from "../utils/error.util.js";
import { parseNumericPattern } from "../utils/parse-pattern.util.js";
import {
    instantFromWallTime,
    readDateParts,
    resolveDisambiguation,
    resolveTimeZone,
} from "../utils/time-zone.util.js";
import { assertLocale } from "../utils/locale.util.js";
import type { ParseDateWithPatternArgumentsType } from "./parse-date-with-pattern.type.js";

/**
 * Parses text written with the same tokens as `formatDate`.
 *
 * Numeric tokens are matched exactly. Month names, weekday names, eras,
 * and AM/PM are matched from `Intl` for `locale`. A day that does not exist returns
 * `undefined`; the parser does not roll it into the next month. Missing
 * fields come from `referenceDate`, except time fields, which become zero
 * when any date field is present.
 *
 * @throws {@link TypeError} When `value` or `pattern` is not a string.
 * @throws {@link RangeError} When the pattern contains an unknown token, `timeZone` is invalid, or `locale` is invalid.
 * @example
 * parseDateWithPattern({ value: "2026-11-26 03:30", pattern: "yyyy-MM-dd HH:mm", timeZone: "Asia/Kolkata" })?.toISOString(); // "2026-11-25T22:00:00.000Z"
 */
export function parseDateWithPattern({
    value,
    pattern,
    timeZone,
    locale,
    referenceDate,
    disambiguation,
}: ParseDateWithPatternArgumentsType): Date | undefined {
    if (typeof value !== "string") {
        throw typeError({
            functionName: "parseDateWithPattern",
            argumentName: "value",
            requirement: "a string",
            value,
        });
    }

    if (typeof pattern !== "string") {
        throw typeError({
            functionName: "parseDateWithPattern",
            argumentName: "pattern",
            requirement: "a string",
            value: pattern,
        });
    }

    if (locale !== undefined) {
        assertLocale({ locale: locale, functionName: "parseDateWithPattern" });
    }

    const zone = resolveTimeZone({
        functionName: "parseDateWithPattern",
        timeZone,
    });
    const referenceInstant =
        referenceDate === undefined
            ? resolveNow()
            : readDateInput({
                  functionName: "parseDateWithPattern",
                  value: referenceDate,
                  timeZone: zone,
              });
    if (referenceInstant === undefined) return undefined;

    const reference = readDateParts({
        epochMilliseconds: referenceInstant.getTime(),
        timeZone: zone,
    });
    const fields = parseNumericPattern({
        functionName: "parseDateWithPattern",
        value,
        pattern,
        reference,
        dateFieldPresent: true,
        locale,
    });
    if (fields === undefined) return undefined;

    try {
        return new Date(
            instantFromWallTime({
                functionName: "parseDateWithPattern",
                parts: fields,
                timeZone: zone,
                disambiguation: resolveDisambiguation({
                    value: disambiguation,
                    functionName: "parseDateWithPattern",
                }),
            }),
        );
    } catch {
        return undefined;
    }
}
