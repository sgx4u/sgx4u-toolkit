import type { PathStyleType } from "./path.type.js";

/** How two arrays are combined when both sides are arrays. */
export type ArrayMergeType = "replace" | "concat" | "index";

/**
 * What a writer does with `__proto__`, `prototype`, and `constructor`.
 *
 * `"skip"` drops the key. `"throw"` raises `RangeError`. `"keep"` writes an
 * own data property and does not walk `Object.prototype`.
 */
export type PrototypeKeysType = "skip" | "throw" | "keep";

/** What a walker does when a nested value points at an ancestor. */
export type CircularPolicyType = "preserve" | "skip" | "throw" | "replace";

/** A key-case conversion. */
export type KeyCaseType =
    | "camelCase"
    | "snakeCase"
    | "kebabCase"
    | "pascalCase"
    | "constantCase"
    | "upper"
    | "lower";

/** A value `removeEmptyValues` can drop. */
export type EmptyValueType =
    "undefined" | "null" | "emptyString" | "emptyArray" | "emptyObject" | "nan";

/**
 * How `cloneDeep` copies a class instance.
 *
 * `"strip"` copies own enumerable properties onto a plain object.
 * `"keep"` creates an object with the same prototype and copies those properties.
 */
export type PrototypePolicyType = "strip" | "keep";

/**
 * Defaults bound by `createObject`, `createObjectJSONPatch`, and `createObjectHash`.
 *
 * Every field is optional. A field that is omitted leaves each function's own
 * default in place. A field that is set becomes the default for functions that
 * accept it, and a per-call value still wins.
 */
export type ObjectConfigType = {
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
     * How two arrays combine during a deep merge.
     *
     * @defaultValue `"replace"`
     */
    arrayMerge?: ArrayMergeType;

    /**
     * How writers treat `__proto__`, `prototype`, and `constructor`.
     *
     * @defaultValue `"skip"`
     */
    prototypeKeys?: PrototypeKeysType;

    /**
     * What a walker does when a nested value points at an ancestor.
     *
     * Bound only when set. Clone and equality otherwise use `"preserve"`,
     * flatten uses `"skip"`, and `stringifyJSON` uses `"throw"`. A config
     * value of `"preserve"` is not passed to `stringifyJSON`.
     *
     * @defaultValue `"preserve"`
     */
    circular?: CircularPolicyType;

    /**
     * The case `convertKeys` writes.
     *
     * @defaultValue `"camelCase"`
     */
    keyCase?: KeyCaseType;

    /**
     * Include enumerable symbol keys.
     *
     * @defaultValue `false`
     */
    includeSymbols?: boolean;

    /**
     * Include non-enumerable string keys.
     *
     * @defaultValue `false`
     */
    includeNonEnumerable?: boolean;

    /**
     * Values `removeEmptyValues` drops.
     *
     * @defaultValue `["undefined"]`
     */
    emptyValues?: readonly EmptyValueType[];

    /**
     * Locales passed to `localeCompare` by `sortKeys`.
     *
     * @defaultValue The runtime locale.
     */
    locale?: string | readonly string[];

    /**
     * Keep a run of capitals together while converting case.
     *
     * @defaultValue `false`
     */
    preserveConsecutiveUppercase?: boolean;

    /**
     * How `cloneDeep` copies a class instance.
     *
     * @defaultValue `"strip"`
     */
    prototypes?: PrototypePolicyType;

    /**
     * The deepest nested level a walker enters. The root is level 0.
     *
     * @defaultValue `Infinity`
     */
    maxDepth?: number;
};
