import type { PrototypeKeysType } from "../types/object-config.type.js";
import type { ObjectPathType, PathStyleType } from "../types/path.type.js";

export type SetPathArgumentsType = {
    /**
     * The object to copy.
     *
     * `null`, primitives, and functions return `undefined`. Arrays are
     * objects and are copied.
     */
    object: unknown;

    /** Where to store `value`. An illegal path returns `undefined`. */
    path: ObjectPathType;

    /** The value to store. It is not cloned. */
    value: unknown;

    /**
     * How a string `path` is parsed.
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
