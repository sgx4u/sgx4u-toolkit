import type {
    CircularPolicyType,
    PrototypeKeysType,
    PrototypePolicyType,
} from "../types/object-config.type.js";

/**
 * Arguments for the options form of `cloneDeep`.
 *
 * A plain object is read as these arguments when it owns `value` and every
 * own string key is one of `value`, `circular`, `prototypes`, or
 * `prototypeKeys`. An object that also owns some other key is cloned as data.
 */
export type CloneDeepArgumentsType = {
    /** The value to copy. */
    value: unknown;

    /**
     * What to do when a nested value points at an ancestor.
     *
     * @defaultValue `"preserve"`
     */
    circular?: CircularPolicyType;

    /**
     * How a class instance is copied.
     *
     * @defaultValue `"strip"`
     */
    prototypes?: PrototypePolicyType;

    /**
     * How `__proto__`, `prototype`, and `constructor` are copied.
     *
     * @defaultValue `"skip"`
     */
    prototypeKeys?: PrototypeKeysType;
};
