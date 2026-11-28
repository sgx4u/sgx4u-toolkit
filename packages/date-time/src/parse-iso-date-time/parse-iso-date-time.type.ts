import type { DisambiguationOptionsType } from "../types/options.type.js";

export type ParseISODateTimeArgumentsType = DisambiguationOptionsType & {
    value: string;
    /** Zone used when the text has no offset. */
    defaultTimeZone?: string;
};
