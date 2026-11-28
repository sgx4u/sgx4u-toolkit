import type { PathStyleType } from "../types/path.type.js";

/** Arguments for the options form of `listCircularPaths`. */
export type ListCircularPathsArgumentsType = {
    /** The value to inspect. Primitives yield an empty array. */
    value: unknown;
    /**
     * How cycle paths are formatted.
     *
     * An unknown style is read as `"dot"`. The function does not throw.
     *
     * @defaultValue `"dot"`
     */
    pathStyle?: PathStyleType;
    /**
     * Separator used when the style is `"dot"`.
     *
     * A value that is not a non-empty string is read as `"."`.
     *
     * @defaultValue `"."`
     */
    pathDelimiter?: string;
};
