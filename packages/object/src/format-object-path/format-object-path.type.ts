import type { PathSegmentType, PathStyleType } from "../types/path.type.js";

export type FormatObjectPathArgumentsType = {
    /**
     * Segments to format.
     *
     * A value that is not an array returns `undefined`. A segment that is
     * not a string or a finite number returns `undefined`.
     */
    segments: readonly PathSegmentType[];

    /**
     * How the segments are written.
     *
     * @defaultValue `"dot"`
     */
    pathStyle?: PathStyleType;

    /**
     * Separator used by a dot path.
     *
     * @defaultValue `"."`
     */
    pathDelimiter?: string;
};
