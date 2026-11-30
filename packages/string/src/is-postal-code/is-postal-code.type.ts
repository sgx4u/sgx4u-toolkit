export type IsPostalCodeOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * ISO 3166-1 alpha-2 country code. Required. Matching ignores case.
     * An unknown code throws `RangeError`.
     */
    country: string;
};
