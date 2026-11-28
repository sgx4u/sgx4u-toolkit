import type { StringUnitType } from "../types/string-unit.type.js";
import type { LocaleArgumentType } from "../utils/locale.util.js";
/** Options for `indexOfMatch` and `lastIndexOfMatch`. */
export type IndexOfMatchOptionsType = {
    value: string;
    search: string;
    /** @defaultValue 0 */ fromIndex?: number;
    /** @defaultValue `"grapheme"` */ unit?: StringUnitType;
    /** @defaultValue false */ ignoreCase?: boolean;
    locale?: LocaleArgumentType;
};
