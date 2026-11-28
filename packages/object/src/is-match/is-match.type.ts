import type { PathSegmentType } from "../types/path.type.js";

export type IsMatchArgumentsType = {
    object: unknown;

    /**
     * The required structure.
     *
     * Extra keys on `object` are allowed. `null` matches only `null`.
     */
    specification: unknown;
};

/** One step passed to an `isMatchWith` comparator. */
export type MatchVisitType = {
    object: unknown;
    specification: unknown;

    /** The key or index that selected this step. Omitted at the root. */
    key?: PropertyKey;

    /** The path from the root. */
    path: PathSegmentType[];
};
