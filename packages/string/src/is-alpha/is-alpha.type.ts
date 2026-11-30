export type IsAlphaOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * `"ascii"` allows only A-Z and a-z. A BCP 47 tag limits letters to that language's usual script.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: string;
};
