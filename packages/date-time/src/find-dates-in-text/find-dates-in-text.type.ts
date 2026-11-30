import type {
    NowOptionsType,
    TimeZoneOptionsType,
} from "../types/options.type.js";

export type FindDatesInTextArgumentsType = NowOptionsType &
    TimeZoneOptionsType & {
        /** The text to scan. */
        text: string;
        /**
         * When `true`, month-day phrases without a year choose the next date.
         *
         * @defaultValue `true`
         */
        preferFuture?: boolean;
    };
