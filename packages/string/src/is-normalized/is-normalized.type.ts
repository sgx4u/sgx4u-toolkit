import type { UnicodeFormType } from "../types/string-unit.type.js";

export type IsNormalizedOptionsType = {
    /** The text to test. A non-string returns `false`. */
    value: string;
    /**
     * Normalization form to compare against.
     *
     * @defaultValue `"NFC"`
     */
    form?: UnicodeFormType;
};
