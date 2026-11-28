import { getMoonPhase } from "./get-moon-phase/get-moon-phase.js";
import { getSunTimes } from "./get-sun-times/get-sun-times.js";
import type { GetSunTimesArgumentsType } from "./get-sun-times/get-sun-times.js";
import type {
    DateTimeConfigType,
    WithConfigType,
} from "./types/date-time-config.type.js";
import {
    applyDateTimeConfig,
    freezeDateTimeConfig,
} from "./utils/config.util.js";

/** Astronomy functions with one config's defaults already applied. */
export type AstronomyInstanceType<Config extends DateTimeConfigType> = {
    getMoonPhase: typeof getMoonPhase;
    getSunTimes(
        getSunTimesArguments: WithConfigType<GetSunTimesArgumentsType, Config>,
    ): ReturnType<typeof getSunTimes>;
};

/**
 * Builds astronomy functions with the same config as `createDateTime`.
 *
 * @param config - Defaults for every call. Omit it to keep the built-in defaults.
 * @throws {@link TypeError} When a config field has the wrong type.
 * @throws {@link RangeError} When a zone, locale, weekday, or other setting is unusable.
 * @example
 * const astronomy = createAstronomy({ timeZone: "UTC" });
 * astronomy.getSunTimes({
 *   date: "2024-03-20",
 *   location: { latitude: 0, longitude: 0 },
 * });
 */
export function createAstronomy<
    const Config extends DateTimeConfigType = DateTimeConfigType,
>(config?: Config): AstronomyInstanceType<Config> {
    const frozen = freezeDateTimeConfig(config);
    return {
        getMoonPhase,
        getSunTimes(getSunTimesArguments) {
            return getSunTimes(
                applyDateTimeConfig({
                    config: frozen,
                    callArguments: getSunTimesArguments,
                }) as GetSunTimesArgumentsType,
            );
        },
    };
}
