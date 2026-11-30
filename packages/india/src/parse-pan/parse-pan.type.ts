/**
 * The holder class named by the fourth character of a PAN.
 *
 * There is no public check digit. The last letter is not verified.
 */
export type PANHolderType =
    | "association of persons"
    | "body of individuals"
    | "company"
    | "firm"
    | "government"
    | "Hindu undivided family"
    | "artificial juridical person"
    | "local authority"
    | "individual"
    | "trust";

/**
 * Fourth character of a PAN.
 *
 * `P` individual, `C` company, `H` Hindu undivided family, `F` firm,
 * `A` association of persons, `T` trust, `B` body of individuals,
 * `L` local authority, `J` artificial juridical person, `G` government.
 */
export type PANHolderTypeCode =
    "A" | "B" | "C" | "F" | "G" | "H" | "J" | "L" | "P" | "T";

/** A PAN parsed into its uppercase form and holder class. */
export type ParsedPANType = {
    /** Uppercase `AAAAA9999A` form. */
    PAN: string;

    /** Holder class named by `holderTypeCode`. */
    holderType: PANHolderType;

    /** Fourth character of `PAN`. */
    holderTypeCode: PANHolderTypeCode;
};
