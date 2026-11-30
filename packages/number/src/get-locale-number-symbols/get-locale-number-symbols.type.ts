/** Arguments for `getLocaleNumberSymbols`. */
export type GetLocaleNumberSymbolsArgumentsType = {
    /**
     * Locale whose number symbols are read.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: string | readonly string[];
};
