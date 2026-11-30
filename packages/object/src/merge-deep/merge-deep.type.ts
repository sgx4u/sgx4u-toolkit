import type {
    ArrayMergeType,
    CircularPolicyType,
    PrototypeKeysType,
} from "../types/object-config.type.js";
import type { MergeVisitType } from "../utils/merge.util.js";

export type { MergeVisitType } from "../utils/merge.util.js";

export type MergeDeepArgumentsType = {
    /**
     * Values merged from left to right.
     *
     * A non-array makes `mergeDeep` return `undefined`.
     */
    objects: readonly unknown[];

    /**
     * How two arrays combine.
     *
     * @defaultValue `"replace"`
     */
    arrayMerge?: ArrayMergeType;

    /**
     * Replaces the default rule when it returns anything other than
     * `undefined`. `undefined` keeps the default merge for that key.
     *
     * @defaultValue omitted. The default merge rule is used.
     * @throws {@link TypeError} When the property is present and is not a function.
     */
    customizer?: (details: MergeVisitType) => unknown;

    /**
     * How `__proto__`, `prototype`, and `constructor` are written.
     *
     * @defaultValue `"skip"`
     */
    prototypeKeys?: PrototypeKeysType;

    /**
     * How a cycle in a source is handled.
     *
     * @defaultValue `"preserve"`
     */
    circular?: CircularPolicyType;
};
