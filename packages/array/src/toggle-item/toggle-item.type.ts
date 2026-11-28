import type { EqualsType } from "../types/equals.type.js";

/** Where {@link toggleItem} inserts an item that is not already present. */
export type TogglePlacementType = "start" | "end";

export type ToggleItemArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];

    /** Item to remove, or to insert when it is absent. */
    item: Item;

    /**
     * Compares an element with `item`.
     *
     * @defaultValue SameValueZero
     */
    equals?: EqualsType<Item>;

    /**
     * Where to insert `item` when no equal element exists.
     *
     * @defaultValue "end"
     */
    placement?: TogglePlacementType;
};
