import type { EqualsType } from "../types/equals.type.js";

export type IsEqualArrayArgumentsType<Item> = {
    first: readonly Item[];
    second: readonly Item[];
    /**
     * Equality for items at the same index. An invalid value makes the result `false`.
     * @defaultValue SameValueZero (`NaN` equals `NaN`, and `-0` equals `0`)
     */
    equals?: EqualsType<Item>;
};
