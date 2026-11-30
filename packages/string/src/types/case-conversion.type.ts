import type { LocaleArgumentType } from "../utils/locale.util.js";

/** Options shared by the programming case converters. */
export type CaseConversionOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * Locale passed to casing.
     *
     * @defaultValue the runtime locale
     */
    locale?: LocaleArgumentType;
    /**
     * When `true`, an acronym such as `ID` stays uppercase in camel, pascal, train, and pascal-snake.
     *
     * @defaultValue false
     */
    keepConsecutiveUppercase?: boolean;
    /**
     * When `true`, a letter and a neighboring digit stay in one word.
     *
     * @defaultValue false
     */
    mergeAmbiguousCharacters?: boolean;
};
