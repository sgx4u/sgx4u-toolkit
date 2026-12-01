import { assertLocale } from "../utils/locale.util.js";
import { rangeError } from "../utils/error.util.js";
import type { GetLocaleDatePatternArgumentsType } from "./get-locale-date-pattern.type.js";

/**
 * Returns the locale's numeric date pattern, such as `dd/MM/yyyy`.
 *
 * The pattern is built from `formatToParts` of a fixed UTC reference date.
 * Day, month, and year parts become `dd`, `MM`, and `yyyy`. Other parts
 * are copied as separators.
 *
 * @throws {@link RangeError} When `style` is not `"short"` or `"medium"`, or `locale` is not a BCP 47 tag.
 * @throws {@link TypeError} When `locale` is not a string.
 * @example
 * getLocaleDatePattern({ locale: "en-US" }); // "MM/dd/yyyy" or the runtime's numeric order
 */
export function getLocaleDatePattern({
    locale,
    style = "short",
}: GetLocaleDatePatternArgumentsType = {}): string {
    assertLocale({ locale: locale, functionName: "getLocaleDatePattern" });
    if (style !== "short" && style !== "medium") {
        throw rangeError({
            functionName: "getLocaleDatePattern",
            argumentName: "style",
            requirement: `"short" or "medium"`,
            value: style,
        });
    }

    const parts = new Intl.DateTimeFormat(locale, {
        timeZone: "UTC",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date(Date.UTC(2000, 10, 26)));
    let pattern = "";
    for (const part of parts) {
        if (part.type === "day") {
            pattern += "dd";
        } else if (part.type === "month") {
            pattern += "MM";
        } else if (part.type === "year") {
            pattern += "yyyy";
        } else if (part.type === "literal") {
            pattern += part.value;
        }
    }

    return pattern;
}
