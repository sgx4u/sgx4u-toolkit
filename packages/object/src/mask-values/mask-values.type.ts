import type { ObjectPathType, PathStyleType } from "../types/path.type.js";

export type MaskValuesArgumentsType = {
    /**
     * The value to copy.
     *
     * A value that is not object-like returns `undefined`.
     */
    object: unknown;
    /** Paths to replace. A missing or illegal path is ignored. */
    paths: readonly ObjectPathType[];
    /**
     * The value written at each found path.
     *
     * @defaultValue `"[Redacted]"`
     */
    replaceWith?: unknown;
    /**
     * How string paths are parsed.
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
