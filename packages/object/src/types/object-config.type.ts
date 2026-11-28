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
     * @defaultValue `"dot"`
     */
    pathStyle?: PathStyleType;

    /**
     * @defaultValue `"."`
     */
    pathDelimiter?: string;

    /**
     * @defaultValue `"replace"`
     */
    arrayMerge?: ArrayMergeType;

    /**
     * @defaultValue `"skip"`
     */
    prototypeKeys?: PrototypeKeysType;

    /**
     * Bound only when set. Clone and equality otherwise use `"preserve"`,
     * flatten uses `"skip"`, and `stringifyJSON` uses `"throw"`.
     *
     * @defaultValue `"preserve"`
     */
    circular?: CircularPolicyType;

    /**
     * @defaultValue `"camelCase"`
     */
    keyCase?: KeyCaseType;

    /**
     * @defaultValue `false`
     */
    includeSymbols?: boolean;

    /**
     * @defaultValue `false`
     */
    includeNonEnumerable?: boolean;

    /**
     * @defaultValue `["undefined"]`
     */
    emptyValues?: readonly EmptyValueType[];

    /**
     * Passed to `localeCompare` by `sortKeys`.
     *
     * @defaultValue The runtime locale.
     */
    locale?: string | readonly string[];

    /**
     * @defaultValue `false`
     */
    preserveConsecutiveUppercase?: boolean;

    /**
     * @defaultValue `"strip"`
     */
    prototypes?: PrototypePolicyType;

    /**
     * @defaultValue `Infinity`
     */
    maxDepth?: number;
};
