import type {
    CircularPolicyType,
    PrototypePolicyType,
} from "../types/object-config.type.js";
import type { CloneVisitType } from "../utils/clone.util.js";

export type { CloneVisitType } from "../utils/clone.util.js";

export type CloneDeepWithArgumentsType = {
    /** The value to copy. */
    value: unknown;

    /**
     * Called before the default clone of each value.
     *
     * Return `cloneContinue` to keep the default clone. Return `undefined`
     * to store `undefined`. Any other return value is used as-is and is not
     * cloned further.
     */
    customizer: (details: CloneVisitType) => unknown;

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
};
