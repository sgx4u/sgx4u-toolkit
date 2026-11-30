import type { IterateeType } from "../types/iteratee.type.js";

/** Which item to keep when `by` returns a key that is already present. */
export type IndexByConflictType = "first" | "last" | "throw";

export type IndexByArgumentsType<Item> = {
    /** Items to index. */
    array: readonly Item[];
    /**
     * Property key or function. The record key is `String` of its result.
     */
    by: IterateeType<Item>;
    /**
     * What to do when two items share a string key.
     * @defaultValue "last"
     */
    onConflict?: IndexByConflictType;
};
