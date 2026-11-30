import type { EqualsType } from "../types/equals.type.js";

export type GetIndexOfArgumentsType<Item> = {
    /** The array to search. A non-array returns `undefined`. */
    array: readonly Item[];

    /** Value to find. `NaN` matches `NaN` under the default equality. */
    value: Item;

    /**
     * Compares an item with `value`.
     *
     * The item is the first argument and `value` is the second. When this
     * is omitted, comparison is SameValueZero: `NaN` equals `NaN`, and
     * `-0` equals `0`.
     *
     * @defaultValue SameValueZero
     */
    equals?: EqualsType<Item>;

    /**
     * Index at which to start searching forward.
     *
     * A negative index counts from the end and is clamped to `0` when it
     * falls before the start. A non-integer makes the search return
     * `undefined`.
     *
     * @defaultValue 0
     */
    fromIndex?: number;
};
