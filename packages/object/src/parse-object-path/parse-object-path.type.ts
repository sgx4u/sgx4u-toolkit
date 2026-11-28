import type { PathStyleType } from "../types/path.type.js";

/** Arguments for the options form of `parseObjectPath`. */
export type ParseObjectPathParamsType = {
    /** Path text. A non-string returns `undefined`. */
    path: string;

    /**
     * How `path` is parsed.
     *
     * An unknown value raises `RangeError`.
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
