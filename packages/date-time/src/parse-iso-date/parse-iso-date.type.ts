import type { TimeZoneOptionsType } from "../types/options.type.js";

export type ParseISODateArgumentsType = TimeZoneOptionsType & {
    /** The candidate text. */
    value: string;
};
