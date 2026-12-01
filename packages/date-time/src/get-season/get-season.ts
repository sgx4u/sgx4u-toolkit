import type { SeasonType } from "../types/astronomy.type.js";
import { readDateInput } from "../utils/date-input.util.js";
import { rangeError } from "../utils/error.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { GetSeasonArgumentsType } from "./get-season.type.js";

const northern: readonly SeasonType[] = [
    "winter",
    "winter",
    "spring",
    "spring",
    "spring",
    "summer",
    "summer",
    "summer",
    "autumn",
    "autumn",
    "autumn",
    "winter",
];

/**
 * Returns the season for a date.
 *
 * Meteorological seasons in the northern hemisphere are spring in March
 * through May, summer in June through August, autumn in September through
 * November, and winter in December through February. The southern
 * hemisphere shifts those by six months.
 *
 * @returns The season, or `undefined` when `date` is not usable.
 * @throws {@link RangeError} When `hemisphere`, `method`, or `timeZone` is invalid.
 * @example
 * getSeason({ date: "2026-07-01T00:00:00Z", timeZone: "UTC" }); // "summer"
 */
export function getSeason({
    date,
    hemisphere = "northern",
    method = "meteorological",
    timeZone,
}: GetSeasonArgumentsType): SeasonType | undefined {
    if (hemisphere !== "northern" && hemisphere !== "southern") {
        throw rangeError({
            functionName: "getSeason",
            argumentName: "hemisphere",
            requirement: `"northern" or "southern"`,
            value: hemisphere,
        });
    }

    if (method !== "meteorological" && method !== "astronomical") {
        throw rangeError({
            functionName: "getSeason",
            argumentName: "method",
            requirement: `"meteorological" or "astronomical"`,
            value: method,
        });
    }

    const zone = resolveTimeZone({ functionName: "getSeason", timeZone });
    const instant = readDateInput({
        functionName: "getSeason",
        value: date,
        timeZone: zone,
    });
    if (instant === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone: zone,
    });
    const month =
        hemisphere === "southern" ? ((parts.month + 5) % 12) + 1 : parts.month;
    if (method === "astronomical") {
        return astronomicalSeason({
            month: parts.month,
            day: parts.day,
            hemisphere,
        });
    }

    return northern[month - 1] as SeasonType;
}

/**
 * A mean-orbit approximation of the equinoxes and solstices, accurate to
 * about a day. The southern hemisphere swaps the names.
 */
function astronomicalSeason({
    month,
    day,
    hemisphere,
}: {
    month: number;
    day: number;
    hemisphere: "northern" | "southern";
}): SeasonType {
    const dayOfYear = monthDayNumber({ month, day });
    const northernSeason = seasonFromDay(dayOfYear);
    if (hemisphere === "northern") return northernSeason;

    const swapped: Record<SeasonType, SeasonType> = {
        spring: "autumn",
        summer: "winter",
        autumn: "spring",
        winter: "summer",
    };
    return swapped[northernSeason];
}

/**
 * Approximate northern boundaries: March 20, June 21, September 22, December 21.
 */
function seasonFromDay(dayOfYear: number): SeasonType {
    if (dayOfYear >= 355 || dayOfYear < 79) return "winter";
    if (dayOfYear < 172) return "spring";
    if (dayOfYear < 265) return "summer";

    return "autumn";
}

/** @param month - Month from 1 through 12. */
function monthDayNumber({
    month,
    day,
}: {
    month: number;
    day: number;
}): number {
    const lengths = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let total = day;
    for (let index = 1; index < month; index += 1) {
        total += lengths[index] as number;
    }

    return total;
}
