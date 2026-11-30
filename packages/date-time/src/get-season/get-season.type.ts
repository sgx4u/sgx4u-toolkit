import type { DateInputType } from "../types/date-input.type.js";
import type { TimeZoneOptionsType } from "../types/options.type.js";

export type GetSeasonArgumentsType = TimeZoneOptionsType & {
    /** The date to classify. */
    date: DateInputType;
    /**
     * The southern hemisphere shifts the meteorological seasons by six months.
     *
     * @defaultValue `"northern"`
     */
    hemisphere?: "northern" | "southern";
    /**
     * Meteorological seasons follow calendar months. Astronomical seasons
     * follow the equinoxes and solstices.
     *
     * @defaultValue `"meteorological"`
     */
    method?: "meteorological" | "astronomical";
};
