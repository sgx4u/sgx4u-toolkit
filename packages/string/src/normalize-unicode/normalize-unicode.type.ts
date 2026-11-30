import type { UnicodeFormType } from "../types/string-unit.type.js";

export type NormalizeUnicodeOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * Normalization form.
     *
     * @defaultValue `"NFC"`
     */
    form?: UnicodeFormType;
};
