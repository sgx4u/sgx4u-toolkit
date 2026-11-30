import type { PathSegmentType, PathStyleType } from "../types/path.type.js";

export type FindPathArgumentsType = {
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
    /**
     * How the returned path is formatted.
     *
     * @defaultValue `"dot"`
     */
    pathStyle?: PathStyleType;
    /**
     * Separator used when `pathStyle` is `"dot"`.
     *
     * @defaultValue `"."`
     */
    pathDelimiter?: string;
};
