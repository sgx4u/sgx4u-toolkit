import type { CollatorSensitivityType } from "../types/string-unit.type.js";
import type { LocaleArgumentType } from "../utils/locale.util.js";
export type CompareStringsOptionsType = {
    first: string;
    second: string;
    locale?: LocaleArgumentType;
    /** @defaultValue false */ numeric?: boolean;
    /** @defaultValue `"variant"` */ sensitivity?: CollatorSensitivityType;
};
