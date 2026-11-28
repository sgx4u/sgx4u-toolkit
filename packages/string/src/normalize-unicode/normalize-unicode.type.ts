import type { UnicodeFormType } from "../types/string-unit.type.js";

export type NormalizeUnicodeOptionsType = {
    value: string;
    /**
     * Normalization form.
     *
     * @defaultValue `"NFC"`
     */
    form?: UnicodeFormType;
};
