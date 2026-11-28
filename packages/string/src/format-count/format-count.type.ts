import type { LocaleArgumentType } from "../utils/locale.util.js";

/**
 * `count` is required. Only English locales are accepted.
 */
export type FormatCountOptionsType = {
    /** The English noun to inflect. */
    value: string;
    /** How many things the phrase names. */
    count: number;
    /**
     * An English language tag used for the number and the noun.
     *
     * @defaultValue `"en"`
     */
    locale?: LocaleArgumentType;
};
