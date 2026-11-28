import type { UnicodeFormType } from "../types/string-unit.type.js";
export type EqualsNormalizedOptionsType = {
    first: string;
    second: string;
    /** @defaultValue `"NFC"` */ form?: UnicodeFormType;
};
