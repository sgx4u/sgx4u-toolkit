import type { IterateeType } from "../types/iteratee.type.js";

export type ChunkByArgumentsType<Item> = {
    /** Items to split where the key changes. */
    array: readonly Item[];
    /**
     * Property key or function. Consecutive equal results stay in one group.
     */
    by: IterateeType<Item>;
};
