import type { EqualsType } from "../types/equals.type.js";
import type { IterateeType } from "../types/iteratee.type.js";

export type GetIntersectionArgumentsType<Item> = {
    /**
     * Arrays to compare. Items come from the first array.
     */
    arrays: readonly (readonly Item[])[];
    /**
     * When set, presence uses SameValueZero on this key. `equals` is not used.
     */
    by?: IterateeType<Item>;
    /**
     * Equality used when `by` is omitted.
     * @defaultValue SameValueZero (`NaN` equals `NaN`, and `-0` equals `0`)
     */
    equals?: EqualsType<Item>;
};
