import { getMoonPhase } from "../get-moon-phase/get-moon-phase.js";
import { getSunTimes } from "../get-sun-times/get-sun-times.js";
import type { GetSunTimesArgumentsType } from "../get-sun-times/get-sun-times.type.js";
import type {
    DateTimeConfigType,
    WithConfigType,
} from "../types/date-time-config.type.js";

/** Astronomy functions with one config's defaults already applied. */
export type AstronomyInstanceType<Config extends DateTimeConfigType> = {
    getMoonPhase: typeof getMoonPhase;
    getSunTimes(
        getSunTimesArguments: WithConfigType<GetSunTimesArgumentsType, Config>,
    ): ReturnType<typeof getSunTimes>;
};
