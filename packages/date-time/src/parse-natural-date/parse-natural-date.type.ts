import type {
    NowOptionsType,
    TimeZoneOptionsType,
} from "../types/options.type.js";

export type ParseNaturalDateParamsType = NowOptionsType &
    TimeZoneOptionsType & {
        text: string;
        /**
         * A month and day with no year resolve to the next occurrence.
         * When false, they resolve to the most recent one.
         *
         * @defaultValue `true`
         */
        preferFuture?: boolean;
    };
