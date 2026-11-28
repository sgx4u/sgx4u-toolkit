import type { LocaleArgumentType } from "../utils/locale.util.js";

/** Only English locales are accepted. */
export type GetIndefiniteArticleOptionsType = {
    /** The word that follows the article. */
    value: string;
    /**
     * An English language tag.
     *
     * @defaultValue `"en"`
     */
    locale?: LocaleArgumentType;
};
