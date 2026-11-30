import type { CollatorSensitivityType } from "../types/string-unit.type.js";
import type { LocaleArgumentType } from "../utils/locale.util.js";
export type EqualsStringOptionsType = {
    /** Left-hand string. A non-string returns `false`. */
    first: string;
    /** Right-hand string. A non-string returns `false`. */
    second: string;
    /**
     * `"base"`, `"accent"`, `"case"`, or `"variant"`.
     *
     * @defaultValue `"variant"`
     */
    sensitivity?: CollatorSensitivityType;
    /**
     * Locale passed to `Intl.Collator`.
     *
     * @defaultValue the runtime locale
     */
    locale?: LocaleArgumentType | undefined;
};
