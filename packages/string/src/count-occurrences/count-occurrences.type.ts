import type { LocaleArgumentType } from "../utils/locale.util.js";
export type CountOccurrencesOptionsType = {
    value: string;
    search: string;
    /** @defaultValue false */ overlap?: boolean;
    /** @defaultValue false */ ignoreCase?: boolean;
    locale?: LocaleArgumentType;
};
