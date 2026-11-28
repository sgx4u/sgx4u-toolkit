import type { StringUnitType } from "../types/string-unit.type.js";
import type { LocaleArgumentType } from "../utils/locale.util.js";
export type EndsWithOptionsType = {
    value: string;
    search: string;
    position?: number;
    /** @defaultValue `"grapheme"` */ unit?: StringUnitType;
    /** @defaultValue false */ ignoreCase?: boolean;
    locale?: LocaleArgumentType;
};
