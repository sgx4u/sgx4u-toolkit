import type { DateInputType } from "../types/date-input.type.js";

/**
 * A place on Earth. Latitude and longitude are degrees. North and east are positive.
 */
export type SunLocationType = {
    /** Degrees north of the equator. Negative is south. */
    latitude: number;
    /** Degrees east of Greenwich. Negative is west. */
    longitude: number;
};

export type GetSunTimesArgumentsType = {
    /** The civil day to measure. */
    date: DateInputType;
    /** The place on Earth. */
    location: SunLocationType;
    /**
     * The time zone of that civil day.
     *
     * @defaultValue The system time zone, read on each call.
     */
    timeZone?: string;
};
