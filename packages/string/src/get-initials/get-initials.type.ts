import type { LocaleArgumentType } from "../utils/locale.util.js";

export type GetInitialsOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * How many initials to keep.
     *
     * @defaultValue 2
     */
    maximumLength?: number;
    /**
     * Locale used for grapheme boundaries and uppercase.
     *
     * @defaultValue the runtime locale
     */
    locale?: LocaleArgumentType;
};
