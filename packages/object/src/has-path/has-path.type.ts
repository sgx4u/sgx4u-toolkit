import type { PrototypeKeysType } from "../types/object-config.type.js";
import type { ObjectPathType, PathStyleType } from "../types/path.type.js";

export type HasPathArgumentsType = {
    /** The value to inspect. Any value is accepted. */
    object: unknown;

    /** The path to test. An illegal path returns `false`. */
    path: ObjectPathType;

    /**
     * Count inherited properties for ordinary keys.
     *
     * A value that is present and is not a boolean returns `false`.
     *
     * @defaultValue `false`
     */
    inherited?: boolean;

    /**
     * How a string `path` is parsed.
     *
     * An unknown value returns `false`.
     *
     * @defaultValue `"dot"`
     */
    pathStyle?: PathStyleType;

    /**
     * Separator used by a dot path.
     *
     * An empty string returns `false`.
     *
     * @defaultValue `"."`
     */
    pathDelimiter?: string;

    /**
     * How dangerous keys are read. `"throw"` is read as `"skip"`.
     *
     * An unknown value returns `false`.
     *
     * @defaultValue `"skip"`
     */
    prototypeKeys?: PrototypeKeysType;
};
