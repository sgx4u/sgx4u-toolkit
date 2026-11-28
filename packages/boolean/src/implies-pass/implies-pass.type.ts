import type { PredicateType } from "../types/predicate.type.js";

/** The two predicates of a material implication. */
export type ImpliesPassInputType<Value> = {
    /**
     * Called first. When it returns `false`, `consequent` is not called.
     */
    antecedent: PredicateType<Value>;
    /** Called only when `antecedent` returns `true`. */
    consequent: PredicateType<Value>;
};
