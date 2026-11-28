import type { PrototypeKeysType } from "../types/object-config.type.js";
import type { ObjectPathType, PathStyleType } from "../types/path.type.js";

export type UnsetPathArgumentsType = {
    /**
     * The object to copy.
     *
     * `null`, primitives, and functions return `undefined`.
     */
    object: unknown;

    /**
     * The path to remove.
     *
     * An illegal path returns `undefined`. A missing path returns `object`.
     */
    path: ObjectPathType;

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
     * How dangerous keys are treated.
     *
     * @defaultValue `"skip"`
     */
    prototypeKeys?: PrototypeKeysType;
};
