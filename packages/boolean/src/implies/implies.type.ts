/** The two booleans of a material implication. */
export type ImpliesInputType = {
    /** The condition. When this is `false`, the implication is `true`. */
    antecedent: unknown;
    /** The result required when `antecedent` is `true`. */
    consequent: unknown;
};
