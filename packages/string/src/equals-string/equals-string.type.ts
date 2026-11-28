import type { CollatorSensitivityType } from "../types/string-unit.type.js";
import type { LocaleArgumentType } from "../utils/locale.util.js";
export type EqualsStringOptionsType = {
    first: string;
    second: string;
    /** @defaultValue `"variant"` */ sensitivity?: CollatorSensitivityType;
    locale?: LocaleArgumentType | undefined;
};
