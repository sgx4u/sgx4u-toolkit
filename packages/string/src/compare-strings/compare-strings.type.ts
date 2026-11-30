import type { CollatorSensitivityType } from "../types/string-unit.type.js";
import type { LocaleArgumentType } from "../utils/locale.util.js";
export type CompareStringsOptionsType = {
    /** Left-hand string. A non-string returns `undefined`. */
    first: string;
    /** Right-hand string. A non-string returns `undefined`. */
    second: string;
    /**
     * Locale passed to `Intl.Collator`.
     *
     * @defaultValue the runtime locale
     */
    locale?: LocaleArgumentType;
    /**
     * When true, digit runs compare by numeric value.
     *
     * @defaultValue false
     */
    numeric?: boolean;
    /**
     * Collator sensitivity. Numeric comparison is always on.
     *
     * @defaultValue `"variant"`
     */
    sensitivity?: CollatorSensitivityType;
};
