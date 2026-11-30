import type { HolidayRuleType } from "../types/holiday.type.js";
import type { TimeZoneOptionsType } from "../types/options.type.js";

/** How a date is matched against a holiday. */
export type CreateHolidayPredicateOptionsType = TimeZoneOptionsType & {
    /**
     * Match the observed substitute day. When false, only the original date matches.
     *
     * @defaultValue `true`
     */
    matchObservedDate?: boolean;
};

export type CreateHolidayPredicateArgumentsType =
    CreateHolidayPredicateOptionsType & {
        /** The holiday rules. */
        rules: readonly HolidayRuleType[];
    };
