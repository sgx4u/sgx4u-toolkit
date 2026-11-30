import type { ObjectPathType, PathStyleType } from "../types/path.type.js";

export type GetPathsArgumentsType = {
    /**
     * The value to read.
     *
     * A non-object returns `undefined` for the whole call.
     */
    object: unknown;

    /**
     * Paths to read, in result order.
     *
     * A value that is not an array returns `undefined`.
     */
    paths: readonly ObjectPathType[];

    /**
     * Used for a path that is missing, illegal, or a sparse hole.
     *
     * A present value of `undefined` does not select this default.
     *
     * @defaultValue `undefined`
     */
    defaultValue?: unknown;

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
