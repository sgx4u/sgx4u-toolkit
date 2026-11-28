import type {
    ArrayMergeType,
    CircularPolicyType,
    EmptyValueType,
    KeyCaseType,
    PrototypeKeysType,
    PrototypePolicyType,
} from "../types/object-config.type.js";
import type { PathStyleType } from "../types/path.type.js";

/** Allowed `pathStyle` values, in error-message order. */
export const pathStyleValues: readonly PathStyleType[] = [
    "dot",
    "json-pointer",
];

/** Allowed `arrayMerge` values, in error-message order. */
export const arrayMergeValues: readonly ArrayMergeType[] = [
    "replace",
    "concat",
    "index",
];

/** Allowed `prototypeKeys` values, in error-message order. */
export const prototypeKeyValues: readonly PrototypeKeysType[] = [
    "skip",
    "throw",
    "keep",
];

/** Allowed `circular` values, in error-message order. */
export const circularValues: readonly CircularPolicyType[] = [
    "preserve",
    "skip",
    "throw",
    "replace",
];

/** Allowed `case` values, in error-message order. */
export const keyCaseValues: readonly KeyCaseType[] = [
    "camelCase",
    "snakeCase",
    "kebabCase",
    "pascalCase",
    "constantCase",
    "upper",
    "lower",
];

/** Allowed `emptyValues` entries, in error-message order. */
export const emptyValueNames: readonly EmptyValueType[] = [
    "undefined",
    "null",
    "emptyString",
    "emptyArray",
    "emptyObject",
    "nan",
];

/** Allowed `prototypes` values, in error-message order. */
export const prototypePolicyValues: readonly PrototypePolicyType[] = [
    "strip",
    "keep",
];

/** Allowed `duplicateValues` values, in error-message order. */
export const duplicateValuePolicies = [
    "last",
    "first",
    "array",
    "throw",
] as const;

/** Default dot-path separator. */
export const defaultPathDelimiter = ".";

/** Default replacement used by `maskValues`. */
export const defaultMaskText = "[Redacted]";

/** Marker `stringifyJSON` writes when `circular` is `"replace"`. */
export const circularMarker = "[Circular]";
