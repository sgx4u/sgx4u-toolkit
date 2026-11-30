/** A GSTIN parsed into its state, PAN, entity number, and check character. */
export type ParsedGSTINType = {
    /** Uppercase 15-character GSTIN. */
    GSTIN: string;

    /** Two-digit state code, including legacy `25`. */
    stateCode: string;

    /**
     * English name of `stateCode`.
     *
     * Every code this package accepts has a name. The field stays
     * `string | undefined` so a caller does not treat the name as
     * guaranteed by the type alone.
     */
    stateName: string | undefined;

    /** Uppercase PAN in characters 3 to 12. */
    PAN: string;

    /** Character 13. `1` to `9` or `A` to `Z`. */
    entityNumber: string;

    /** Character 15, the base-36 check character. */
    checkCharacter: string;
};
