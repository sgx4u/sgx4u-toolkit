import type { EqualsType } from "../types/equals.type.js";

export type ReplaceItemArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];

    /** Item to find. */
    item: Item;

    /** Value written in place of a match. */
    replacement: Item;

    /**
     * Compares an element with `item`.
     *
     * @defaultValue SameValueZero
     */
    equals?: EqualsType<Item>;

    /**
     * When true, every match is replaced. Otherwise only the first match is.
     *
     * @defaultValue false
     */
    all?: boolean;
};
