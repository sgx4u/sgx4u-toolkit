import { assertLocale } from "../utils/locale.util.js";

/**
 * Reports whether a locale uses a 12-hour or 24-hour clock.
 *
 * @param locale - A BCP 47 tag. Omit it to use the runtime locale.
 * @throws {@link RangeError} When `locale` is not a BCP 47 language tag.
 * @throws {@link TypeError} When `locale` is not a string.
 * @example
 * getLocaleHourCycle("en-US"); // "h12"
 */
export function getLocaleHourCycle(
    locale?: string,
): "h11" | "h12" | "h23" | "h24" {
    assertLocale({ locale: locale, functionName: "getLocaleHourCycle" });
    return new Intl.DateTimeFormat(locale, {
        hour: "numeric",
    }).resolvedOptions().hourCycle as "h11" | "h12" | "h23" | "h24";
}
