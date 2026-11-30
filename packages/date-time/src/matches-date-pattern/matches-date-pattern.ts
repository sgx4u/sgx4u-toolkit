import { typeError } from "../utils/error.util.js";
import { parseDateWithPattern } from "../parse-date-with-pattern/parse-date-with-pattern.js";
import type { MatchesDatePatternArgumentsType } from "./matches-date-pattern.type.js";

/**
 * Reports whether text fits a date pattern and is a real date.
 *
 * @throws {@link TypeError} When `value` or `pattern` is not a string.
 * @throws {@link RangeError} When the pattern contains an unknown token.
 * @example
 * matchesDatePattern({ value: "2026-11-26", pattern: "yyyy-MM-dd" }); // true
 */
export function matchesDatePattern({
    value,
    pattern,
    locale,
}: MatchesDatePatternArgumentsType): boolean {
    if (typeof value !== "string") {
        throw typeError({
            functionName: "matchesDatePattern",
            argumentName: "value",
            requirement: "a string",
            value,
        });
    }

    if (typeof pattern !== "string") {
        throw typeError({
            functionName: "matchesDatePattern",
            argumentName: "pattern",
            requirement: "a string",
            value: pattern,
        });
    }

    return (
        parseDateWithPattern({
            value,
            pattern,
            timeZone: "UTC",
            ...(locale !== undefined ? { locale } : {}),
        }) !== undefined
    );
}
