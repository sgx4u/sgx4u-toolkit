import type { MatchVisitType } from "../is-match/is-match.type.js";

export type { MatchVisitType } from "../is-match/is-match.type.js";

export type IsMatchWithArgumentsType = {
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
