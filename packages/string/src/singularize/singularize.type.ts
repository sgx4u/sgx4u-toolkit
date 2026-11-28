import type { LocaleArgumentType } from "../utils/locale.util.js";

/** Only English locales are accepted. */
export type SingularizeOptionsType = {
    /** An English noun. */
    value: string;
    /**
     * An English language tag, such as `en` or `en-US`.
     *
     * @defaultValue `"en"`
     */
    locale?: LocaleArgumentType;
};
