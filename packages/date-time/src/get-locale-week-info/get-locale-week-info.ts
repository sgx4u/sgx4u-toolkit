import type { LocaleWeekInfoType } from "../types/calendar-grid.type.js";
import { assertLocale } from "../utils/locale.util.js";
import { localeWeekInfo } from "../utils/week.util.js";

/**
 * Returns the week rules `Intl` reports for a locale.
 *
 * When the runtime has no week data, the result is the ISO default:
 * Monday, weekend Saturday and Sunday, and four days in the first week.
 *
 * @param locale - A BCP 47 tag. Omit it to use the runtime locale.
 * @throws {@link RangeError} When `locale` is not a BCP 47 language tag.
 * @throws {@link TypeError} When `locale` is not a string.
 * @example
 * getLocaleWeekInfo("en-US").firstDay; // 7
 */
export function getLocaleWeekInfo(locale?: string): LocaleWeekInfoType {
    assertLocale({ locale: locale, functionName: "getLocaleWeekInfo" });
    return localeWeekInfo(locale);
}
