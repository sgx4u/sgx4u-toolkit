import type { MatchVisitType } from "../utils/match.util.js";

export type { MatchVisitType } from "../utils/match.util.js";

export type IsMatchWithArgumentsType = {
    /** The value to test. A non-object returns `false`. */
    object: unknown;

    /**
     * The required structure.
     *
     * Extra keys on `object` are allowed. `null` matches only `null`.
     */
    specification: unknown;

    /**
     * Return a boolean to decide this step. Return `undefined` to use the
     * default `isMatch` rule.
     */
    comparator: (details: MatchVisitType) => boolean | undefined;
};
