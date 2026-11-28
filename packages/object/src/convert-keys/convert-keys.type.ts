import type { KeyCaseType } from "../types/object-config.type.js";
import type { ObjectPathType, PathStyleType } from "../types/path.type.js";

export type ConvertKeysArgumentsType = {
    /**
     * The dictionary whose keys are converted.
     *
     * `null`, primitives, and arrays return `undefined`. Objects inside arrays
     * are converted when `deep` is true.
     */
    object: unknown;

    /**
     * The case to apply to each key.
     *
     * @defaultValue `"camelCase"`
     */
    case?: KeyCaseType;

    /**
     * When true, also convert nested plain objects and objects inside arrays.
     *
     * @defaultValue `true`
     */
    deep?: boolean;

    /**
     * Keep a run of two or more uppercase letters together in `camelCase` and
     * `pascalCase`. `snakeCase`, `kebabCase`, and `constantCase` still split
     * that run into words.
     *
     * @defaultValue `false`
     */
    preserveConsecutiveUppercase?: boolean;

    /**
     * Keys that stay unchanged. A string matches the whole key. A regular
     * expression matches when it tests true. The call does not change
     * `lastIndex`.
     *
     * @defaultValue `[]`
     */
    exclude?: readonly (string | RegExp)[];

    /**
     * Paths whose descendant keys stay unchanged.
     *
     * The key named by the path is still converted. PathsType are matched against
     * the original key names, before conversion. A dot path and a JSON Pointer
     * are read with `pathStyle`.
     *
     * @defaultValue `[]`
     */
    stopPaths?: readonly ObjectPathType[];

    /**
     * How string values in `stopPaths` are parsed.
     *
     * @defaultValue `"dot"`
     */
    pathStyle?: PathStyleType;
};
