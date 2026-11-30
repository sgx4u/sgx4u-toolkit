export type IsAlphanumericOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * `"ascii"` or a BCP 47 tag. See `isAlpha`.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: string;
};
