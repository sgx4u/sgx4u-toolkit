export type { MatchVisitType } from "../utils/match.util.js";

export type IsMatchArgumentsType = {
    /** The value to test. A non-object returns `false`. */
    object: unknown;

    /**
     * The required structure.
     *
     * Extra keys on `object` are allowed. `null` matches only `null`.
     */
    specification: unknown;
};
