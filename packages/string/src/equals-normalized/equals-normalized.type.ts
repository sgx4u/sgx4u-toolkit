import type { UnicodeFormType } from "../types/string-unit.type.js";
export type EqualsNormalizedOptionsType = {
    /** Left-hand string. A non-string returns `false`. */
    first: string;
    /** Right-hand string. A non-string returns `false`. */
    second: string;
    /**
     * `"NFC"`, `"NFD"`, `"NFKC"`, or `"NFKD"`.
     *
     * @defaultValue `"NFC"`
     */
    form?: UnicodeFormType;
};
