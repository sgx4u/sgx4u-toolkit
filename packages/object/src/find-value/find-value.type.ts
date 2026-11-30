import type { PathSegmentType } from "../types/path.type.js";

export type FindValueArgumentsType = {
    /** The value to search. A primitive is visited once. */
    object: unknown;
    /**
     * Returns true when this node is the match.
     *
     * Called as `predicate(value, path, object)`. `path` is the segment list
     * from the root, and `object` is the value originally passed in.
     */
    predicate: (
        value: unknown,
        path: readonly PathSegmentType[],
        object: unknown,
    ) => boolean;
};
