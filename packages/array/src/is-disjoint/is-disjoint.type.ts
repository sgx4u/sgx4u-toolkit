import type { EqualsType } from "../types/equals.type.js";

export type IsDisjointArgumentsType<Item> = {
    first: readonly Item[];
    second: readonly Item[];
    /**
     * Equality for an item from each array. An invalid value makes the result `false`.
     * @defaultValue SameValueZero (`NaN` equals `NaN`, and `-0` equals `0`)
     */
    equals?: EqualsType<Item>;
};
