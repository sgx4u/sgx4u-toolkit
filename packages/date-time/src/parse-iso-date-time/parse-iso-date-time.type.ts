import type { DisambiguationOptionsType } from "../types/options.type.js";

export type ParseISODateTimeParamsType = DisambiguationOptionsType & {
    value: string;
    /** Zone used when the text has no offset. */
    defaultTimeZone?: string;
};
