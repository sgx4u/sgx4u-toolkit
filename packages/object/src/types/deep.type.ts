import type { ObjectPathType, PathSegmentType } from "./path.type.js";

/** String keys of `T`, as an array type. */
export type ObjectKeysType<T> = Extract<keyof T, string>[];

/** Values of the string keys of `T`, as an array type. */
export type ObjectValuesType<T> = T[Extract<keyof T, string>][];

/** Entries of the string keys of `T`. */
export type ObjectEntriesType<T> = {
    [Key in Extract<keyof T, string>]: [Key, T[Key]];
}[Extract<keyof T, string>][];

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
    | ((...args: never[]) => unknown);

/**
 * `Partial` applied at every plain-object level. Arrays are mapped.
 */
export type PartialDeepType<T> = T extends DeepLeafType
    ? T
    : T extends readonly (infer Element)[]
      ? PartialDeepType<Element>[]
      : T extends object
        ? { [Key in keyof T]?: PartialDeepType<T[Key]> }
        : T;

/**
 * `Required` applied at every plain-object level. Arrays are mapped.
 */
export type RequiredDeepType<T> = T extends DeepLeafType
    ? T
    : T extends readonly (infer Element)[]
      ? RequiredDeepType<Element>[]
      : T extends object
        ? { [Key in keyof T]-?: RequiredDeepType<T[Key]> }
        : T;

/**
 * `Readonly` applied at every plain-object level. Arrays become readonly.
 */
export type ReadonlyDeepType<T> = T extends DeepLeafType
    ? T
    : T extends readonly (infer Element)[]
      ? readonly ReadonlyDeepType<Element>[]
      : T extends object
        ? { readonly [Key in keyof T]: ReadonlyDeepType<T[Key]> }
        : T;

/** Removes `readonly` at every plain-object level. */
export type WritableDeepType<T> = T extends DeepLeafType
    ? T
    : T extends readonly (infer Element)[]
      ? WritableDeepType<Element>[]
      : T extends object
        ? { -readonly [Key in keyof T]: WritableDeepType<T[Key]> }
        : T;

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

/** Dot paths of `T`, limited to five levels so the union stays finite. */
export type PathsType<T, Depth extends number = 4> = Depth extends 0
    ? never
    : T extends DeepLeafType
      ? never
      : T extends readonly (infer Element)[]
        ? PathsType<Element, DepthStepType[Depth]> extends infer Nested
            ? Nested extends string
                ? number | `${number}` | JoinPathType<`${number}`, Nested>
                : number | `${number}`
            : never
        : T extends object
          ? {
                [Key in Extract<keyof T, string>]: PathsType<
                    T[Key],
                    DepthStepType[Depth]
                > extends infer Nested
                    ? Nested extends string
                        ? Key | JoinPathType<Key, Nested>
                        : Key
                    : Key;
            }[Extract<keyof T, string>]
          : never;

type IndexAtType<
    T,
    Key extends string | number,
> = T extends readonly (infer Element)[]
    ? Key extends number
        ? Element
        : Key extends `${number}`
          ? Element
          : unknown
    : Key extends keyof T
      ? T[Key]
      : unknown;

type SegmentsValueType<
    T,
    Segments extends readonly PathSegmentType[],
> = Segments extends readonly [infer Head, ...infer Rest]
    ? Rest extends readonly PathSegmentType[]
        ? Head extends string | number
            ? SegmentsValueType<IndexAtType<T, Head>, Rest>
            : unknown
        : unknown
    : T;

type StringValueType<T, Path extends string> = string extends Path
    ? unknown
    : Path extends `${infer Head}.${infer Rest}`
      ? StringValueType<IndexAtType<T, Head>, Rest>
      : Path extends `${infer Head}[${infer Index}]${infer Rest}`
        ? Rest extends `.${infer After}`
            ? StringValueType<IndexAtType<IndexAtType<T, Head>, Index>, After>
            : Rest extends ""
              ? IndexAtType<IndexAtType<T, Head>, Index>
              : StringValueType<IndexAtType<IndexAtType<T, Head>, Index>, Rest>
        : IndexAtType<T, Path>;

/**
 * The type at `Path` in `T`.
 *
 * A wide `string` or `number` path resolves to `unknown`. A literal dot path
 * such as `"a.b"` or `"a[0].b"` resolves to the property type.
 */
export type PathValueType<
    T,
    Path extends string | readonly PathSegmentType[],
> = Path extends readonly PathSegmentType[]
    ? SegmentsValueType<T, Path>
    : Path extends string
      ? StringValueType<T, Path>
      : unknown;

type BuildFromPathType<T, Path extends string> = string extends Path
    ? PartialDeepType<T>
    : Path extends `${infer Head}.${infer Rest}`
      ? Head extends keyof T
          ? { [Key in Head]: BuildFromPathType<T[Head], Rest> }
          : PartialDeepType<T>
      : Path extends keyof T
        ? { [Key in Path]: T[Path] }
        : PartialDeepType<T>;

type UnionToIntersectionType<Union> = (
    Union extends unknown ? (value: Union) => void : never
) extends (value: infer Intersection) => void
    ? Intersection
    : never;

/**
 * `T` narrowed to the given string paths.
 *
 * Non-string paths fall back to a deep partial of `T`.
 */
export type PickDeepType<T, PathsList extends readonly ObjectPathType[]> =
    Extract<PathsList[number], string> extends never
        ? PartialDeepType<T>
        : UnionToIntersectionType<
              BuildFromPathType<T, Extract<PathsList[number], string>>
          >;

/**
 * `T` with the given string paths removed at the type level.
 *
 * The runtime `omitPaths` result is wider than this helper can always express,
 * so the type is a deep partial when a path is not a plain string.
 */
export type OmitDeepType<
    T,
    PathsList extends readonly ObjectPathType[],
> = PathsList extends readonly ObjectPathType[] ? PartialDeepType<T> : never;
