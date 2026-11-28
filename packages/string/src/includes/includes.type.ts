import type { LocaleArgumentType } from "../utils/locale.util.js";
export type IncludesOptionsType = {
    value: string;
    search: string;
    /** @defaultValue false */ ignoreCase?: boolean;
    locale?: LocaleArgumentType | undefined;
};
