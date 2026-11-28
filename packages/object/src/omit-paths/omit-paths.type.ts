import type { ObjectPathType, PathStyleType } from "../types/path.type.js";

export type OmitPathsArgumentsType = {
    /**
     * The value to copy.
     *
     * `null`, primitives, and functions return `undefined`.
     */
    object: unknown;

    /**
     * Paths to remove. Missing and illegal paths are ignored.
     *
     * A value that is not an array returns `undefined`.
     */
    paths: readonly ObjectPathType[];

    /**
     * How a string path is parsed.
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
