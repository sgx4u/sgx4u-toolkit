import type { LocaleArgumentType } from "../utils/locale.util.js";

/**
 * There is no noun. `count` is required and must be a safe integer.
 */
export type GetOrdinalOptionsType = {
    /** The integer to write with an English ordinal suffix. */
    count: number;
    /**
     * An English language tag.
     *
     * @defaultValue `"en"`
     */
    locale?: LocaleArgumentType;
};
