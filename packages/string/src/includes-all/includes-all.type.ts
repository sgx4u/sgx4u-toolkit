import type { LocaleArgumentType } from "../utils/locale.util.js";
export type IncludesAllOptionsType = {
    value: string;
    searches: readonly string[];
    /** @defaultValue false */ ignoreCase?: boolean;
    locale?: LocaleArgumentType;
};
