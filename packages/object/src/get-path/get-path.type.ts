import type { PrototypeKeysType } from "../types/object-config.type.js";
import type { PathValueType } from "../types/deep.type.js";
import type {
    ObjectPathType,
    PathSegmentType,
    PathStyleType,
} from "../types/path.type.js";

/**
 * `ObjectType` is the value being read. `Path` is the path literal when the
 * caller passes one. `DefaultValue` is the type of `defaultValue` when it is
 * passed, and `undefined` when it is omitted.
 */
export type GetPathArgumentsType<
    ObjectType = unknown,
    Path extends ObjectPathType = ObjectPathType,
    DefaultValue = undefined,
> = {
    /** The value to read. An empty path returns this value. */
    object: ObjectType;

    /** A dot path, a JSON Pointer, a number, or an array of segments. */
    path: Path;

    /**
     * Returned when the path is missing or illegal.
     *
     * A present value of `undefined` does not select this default.
     *
     * @defaultValue `undefined`
     */
    defaultValue?: DefaultValue;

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
     * How dangerous keys are read. `"throw"` is read as `"skip"` and does
     * not raise. An unknown value raises `RangeError`.
     *
     * @defaultValue `"skip"`
     */
    prototypeKeys?: PrototypeKeysType;
};

/**
 * The value at `Path`, or `DefaultValue` when the path is missing.
 *
 * A number path is `unknown` united with the default. `PathValueType` resolves a
 * literal string such as `"a.b"` and a segment array. A bracket string such
 * as `"a[0].b"` stays wide because `PathValueType` matches the dot first.
 */
export type GetPathResultType<
    ObjectType,
    Path extends ObjectPathType,
    DefaultValue,
> = Path extends readonly PathSegmentType[]
    ? PathValueType<ObjectType, Path> | DefaultValue
    : Path extends string
      ? PathValueType<ObjectType, Path> | DefaultValue
      : unknown | DefaultValue;
