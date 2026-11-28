import type {
    DisambiguationOptionsType,
    TimeZoneOptionsType,
} from "../types/options.type.js";
import type { DatePartsInputType } from "../types/time.type.js";

export type CreateDateParamsType = DatePartsInputType &
    TimeZoneOptionsType &
    DisambiguationOptionsType;
