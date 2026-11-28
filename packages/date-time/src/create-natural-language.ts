import { findDatesInText } from "./find-dates-in-text/find-dates-in-text.js";
import type { FindDatesInTextParamsType } from "./find-dates-in-text/find-dates-in-text.type.js";
import { parseNaturalDate } from "./parse-natural-date/parse-natural-date.js";
import type { ParseNaturalDateParamsType } from "./parse-natural-date/parse-natural-date.type.js";
import { parseNaturalDateRange } from "./parse-natural-date-range/parse-natural-date-range.js";
import type { ParseNaturalDateRangeParamsType } from "./parse-natural-date-range/parse-natural-date-range.js";
import type {
    DateTimeConfigType,
    WithConfigType,
} from "./types/date-time-config.type.js";
import {
    applyDateTimeConfig,
    freezeDateTimeConfig,
} from "./utils/config.util.js";

/** English date functions with one config's defaults already applied. */
export type NaturalLanguageInstanceType<Config extends DateTimeConfigType> = {
    findDatesInText(
        params: WithConfigType<FindDatesInTextParamsType, Config>,
    ): ReturnType<typeof findDatesInText>;
    parseNaturalDate(
        params: WithConfigType<ParseNaturalDateParamsType, Config>,
    ): ReturnType<typeof parseNaturalDate>;
    parseNaturalDateRange(
        params: WithConfigType<ParseNaturalDateRangeParamsType, Config>,
    ): ReturnType<typeof parseNaturalDateRange>;
};

/**
 * Builds English date functions with the same config as `createDateTime`.
 *
 * @param config - Defaults for every call. Omit it to keep the built-in defaults.
 * @throws {@link TypeError} When a config field has the wrong type.
 * @throws {@link RangeError} When a zone, locale, weekday, or other setting is unusable.
 * @example
 * const english = createNaturalLanguage({ timeZone: "UTC" });
 * english.parseNaturalDate({ text: "tomorrow", now: "2026-11-26T12:00:00Z" });
 */
export function createNaturalLanguage<
    const Config extends DateTimeConfigType = DateTimeConfigType,
>(config?: Config): NaturalLanguageInstanceType<Config> {
    const frozen = freezeDateTimeConfig(config);
    return {
        findDatesInText(params) {
            return findDatesInText(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                }) as FindDatesInTextParamsType,
            );
        },
        parseNaturalDate(params) {
            return parseNaturalDate(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                }) as ParseNaturalDateParamsType,
            );
        },
        parseNaturalDateRange(params) {
            return parseNaturalDateRange(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                }) as ParseNaturalDateRangeParamsType,
            );
        },
    };
}
