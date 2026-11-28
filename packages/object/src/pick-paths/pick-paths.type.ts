import type { ObjectPathType, PathStyleType } from "../types/path.type.js";

export type PickPathsArgumentsType = {
    /**
     * The value to project.
     *
     * `null`, primitives, and functions return `undefined`. Arrays are
     * rebuilt as arrays.
     */
    object: unknown;

    /**
     * Paths to copy. Missing and illegal paths are left out.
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
