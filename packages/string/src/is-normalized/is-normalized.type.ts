import type { UnicodeFormType } from "../types/string-unit.type.js";

export type IsNormalizedOptionsType = {
    value: string;
    /**
     * Normalization form to compare against.
     *
     * @defaultValue `"NFC"`
     */
    form?: UnicodeFormType;
};
