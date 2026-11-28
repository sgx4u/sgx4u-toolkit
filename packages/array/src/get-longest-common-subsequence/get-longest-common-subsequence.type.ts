import type { EqualsType } from "../types/equals.type.js";

export type GetLongestCommonSubsequenceArgumentsType<Item> = {
    /** The first sequence. Result items come from here. It is not mutated. */
    first: readonly Item[];
    /** The second sequence. It is not mutated. */
    second: readonly Item[];
    /**
     * Compares two items.
     * @defaultValue SameValueZero
     */
    equals?: EqualsType<Item>;
};
