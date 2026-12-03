/**
 * The holder class named by the fourth character of a PAN.
 *
 * There is no public check digit. The last letter is not verified.
 */
export type PanHolderType =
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
export type PanHolderTypeCode =
    "A" | "B" | "C" | "F" | "G" | "H" | "J" | "L" | "P" | "T";

/** A PAN parsed into its uppercase form and holder class. */
export type ParsedPanType = {
    /** Uppercase `AAAAA9999A` form. */
    pan: string;

    /** Holder class named by `holderTypeCode`. */
    holderType: PanHolderType;

    /** Fourth character of `PAN`. */
    holderTypeCode: PanHolderTypeCode;
};
