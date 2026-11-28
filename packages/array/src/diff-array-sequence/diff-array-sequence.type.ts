import type { EqualsType } from "../types/equals.type.js";

export type DiffArraySequenceArgumentsType<Item> = {
    /** The previous sequence. It is not mutated. */
    first: readonly Item[];
    /** The next sequence. It is not mutated. */
    second: readonly Item[];
    /**
     * Compares two items.
     * @defaultValue SameValueZero
     */
    equals?: EqualsType<Item>;
};
