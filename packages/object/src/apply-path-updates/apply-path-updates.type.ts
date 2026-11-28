import type { PrototypeKeysType } from "../types/object-config.type.js";
import type { ObjectPathType, PathStyleType } from "../types/path.type.js";

/** One write applied by `applyPathUpdates`. */
export type PathUpdateType = {
    /** Where to store `value`. */
    path: ObjectPathType;

    /** The value to store. It is not cloned. */
    value: unknown;
};

export type ApplyPathUpdatesArgumentsType = {
    /**
     * The object to copy.
     *
     * `null`, primitives, and functions return `undefined`.
     */
    object: unknown;

    /**
     * Writes to apply from left to right.
     *
     * A plain object uses its own enumerable string keys as path text. An
     * array uses each entry's `path` and `value`. Any other value returns
     * `undefined`.
     */
    updates: Readonly<Record<string, unknown>> | readonly PathUpdateType[];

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

    /**
     * How dangerous keys are written.
     *
     * @defaultValue `"skip"`
     */
    prototypeKeys?: PrototypeKeysType;
};
