import type { StringUnitType } from "../types/string-unit.type.js";
import type { LocaleArgumentType } from "../utils/locale.util.js";
export type StartsWithOptionsType = {
    value: string;
    search: string;
    /** @defaultValue 0 */
    position?: number;
    /** @defaultValue `"grapheme"` */
    unit?: StringUnitType;
    /** @defaultValue false */
    ignoreCase?: boolean;
    locale?: LocaleArgumentType;
};
