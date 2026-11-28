import type { ObjectPathType, PathSegmentType } from "./path.type.js";

/** String keys of `Value`, as an array type. */
export type ObjectKeysType<Value> = Extract<keyof Value, string>[];

/** Values of the string keys of `Value`, as an array type. */
export type ObjectValuesType<Value> = Value[Extract<keyof Value, string>][];

/** Entries of the string keys of `Value`. */
export type ObjectEntriesType<Value> = {
    [Key in Extract<keyof Value, string>]: [Key, Value[Key]];
}[Extract<keyof Value, string>][];

/** Built-ins that stay leaves in the deep mapped types. */
type DeepLeafType =
    | Date
    | RegExp
    | Map<unknown, unknown>
    | Set<unknown>
    | WeakMap<object, unknown>
    | WeakSet<object>
    | Error
    | URL
    | URLSearchParams
    | ArrayBuffer
    | DataView
    | Promise<unknown>
    | ((...argumentList: never[]) => unknown);

/**
 * `Partial` applied at every plain-object level. Arrays are mapped.
 */
export type PartialDeepType<Value> = Value extends DeepLeafType
    ? Value
    : Value extends readonly (infer Element)[]
      ? PartialDeepType<Element>[]
      : Value extends object
        ? { [Key in keyof Value]?: PartialDeepType<Value[Key]> }
        : Value;

/**
 * `Required` applied at every plain-object level. Arrays are mapped.
 */
export type RequiredDeepType<Value> = Value extends DeepLeafType
    ? Value
    : Value extends readonly (infer Element)[]
      ? RequiredDeepType<Element>[]
      : Value extends object
        ? { [Key in keyof Value]-?: RequiredDeepType<Value[Key]> }
        : Value;

/**
 * `Readonly` applied at every plain-object level. Arrays become readonly.
 */
export type ReadonlyDeepType<Value> = Value extends DeepLeafType
    ? Value
    : Value extends readonly (infer Element)[]
      ? readonly ReadonlyDeepType<Element>[]
      : Value extends object
        ? { readonly [Key in keyof Value]: ReadonlyDeepType<Value[Key]> }
        : Value;

/** Removes `readonly` at every plain-object level. */
export type WritableDeepType<Value> = Value extends DeepLeafType
    ? Value
    : Value extends readonly (infer Element)[]
      ? WritableDeepType<Element>[]
      : Value extends object
        ? { -readonly [Key in keyof Value]: WritableDeepType<Value[Key]> }
        : Value;

/**
 * Deep merge of `Left` and `Right`. Arrays are replaced by the right side.
 */
export type MergeDeepType<Left, Right> = Right extends readonly unknown[]
    ? Right
    : Left extends readonly unknown[]
      ? Right
      : Left extends object
        ? Right extends object
            ? Omit<Left, keyof Right> & {
                  [Key in keyof Right]: Key extends keyof Left
                      ? MergeDeepType<Left[Key], Right[Key]>
                      : Right[Key];
              }
            : Right
        : Right;

type DepthStepType = [never, 0, 1, 2, 3, 4];

type JoinPathType<Left extends string, Right extends string> = Right extends ""
    ? Left
    : `${Left}.${Right}`;

/** Dot paths of `Value`, limited to five levels so the union stays finite. */
export type PathsType<Value, Depth extends number = 4> = Depth extends 0
    ? never
    : Value extends DeepLeafType
      ? never
      : Value extends readonly (infer Element)[]
        ? PathsType<Element, DepthStepType[Depth]> extends infer Nested
            ? Nested extends string
                ? number | `${number}` | JoinPathType<`${number}`, Nested>
                : number | `${number}`
            : never
        : Value extends object
          ? {
                [Key in Extract<keyof Value, string>]: PathsType<
                    Value[Key],
                    DepthStepType[Depth]
                > extends infer Nested
                    ? Nested extends string
                        ? Key | JoinPathType<Key, Nested>
                        : Key
                    : Key;
            }[Extract<keyof Value, string>]
          : never;

type IndexAtType<
    Value,
    Key extends string | number,
> = Value extends readonly (infer Element)[]
    ? Key extends number
        ? Element
        : Key extends `${number}`
          ? Element
          : unknown
    : Key extends keyof Value
      ? Value[Key]
      : unknown;

type SegmentsValueType<
    Value,
    Segments extends readonly PathSegmentType[],
> = Segments extends readonly [infer Head, ...infer Rest]
    ? Rest extends readonly PathSegmentType[]
        ? Head extends string | number
            ? SegmentsValueType<IndexAtType<Value, Head>, Rest>
            : unknown
        : unknown
    : Value;

type StringValueType<Value, Path extends string> = string extends Path
    ? unknown
    : Path extends `${infer Head}.${infer Rest}`
      ? StringValueType<IndexAtType<Value, Head>, Rest>
      : Path extends `${infer Head}[${infer Index}]${infer Rest}`
        ? Rest extends `.${infer After}`
            ? StringValueType<
                  IndexAtType<IndexAtType<Value, Head>, Index>,
                  After
              >
            : Rest extends ""
              ? IndexAtType<IndexAtType<Value, Head>, Index>
              : StringValueType<
                    IndexAtType<IndexAtType<Value, Head>, Index>,
                    Rest
                >
        : IndexAtType<Value, Path>;

/**
 * The type at `Path` in `Value`.
 *
 * A wide `string` or `number` path resolves to `unknown`. A literal dot path
 * such as `"a.b"` or `"a[0].b"` resolves to the property type.
 */
export type PathValueType<
    Value,
    Path extends string | readonly PathSegmentType[],
> = Path extends readonly PathSegmentType[]
    ? SegmentsValueType<Value, Path>
    : Path extends string
      ? StringValueType<Value, Path>
      : unknown;

type BuildFromPathType<Value, Path extends string> = string extends Path
    ? PartialDeepType<Value>
    : Path extends `${infer Head}.${infer Rest}`
      ? Head extends keyof Value
          ? { [Key in Head]: BuildFromPathType<Value[Head], Rest> }
          : PartialDeepType<Value>
      : Path extends keyof Value
        ? { [Key in Path]: Value[Path] }
        : PartialDeepType<Value>;

type UnionToIntersectionType<Union> = (
    Union extends unknown ? (value: Union) => void : never
) extends (value: infer Intersection) => void
    ? Intersection
    : never;

/**
 * `Value` narrowed to the given string paths.
 *
 * Non-string paths fall back to a deep partial of `Value`.
 */
export type PickDeepType<Value, PathsList extends readonly ObjectPathType[]> =
    Extract<PathsList[number], string> extends never
        ? PartialDeepType<Value>
        : UnionToIntersectionType<
              BuildFromPathType<Value, Extract<PathsList[number], string>>
          >;

/**
 * `Value` with the given string paths removed at the type level.
 *
 * The runtime `omitPaths` result is wider than this helper can always express,
 * so the type is a deep partial when a path is not a plain string.
 */
export type OmitDeepType<
    Value,
    PathsList extends readonly ObjectPathType[],
> = PathsList extends readonly ObjectPathType[]
    ? PartialDeepType<Value>
    : never;
