import type { IterateeType } from "../types/iteratee.type.js";
import type { UniqueKeepType } from "../get-unique-items/get-unique-items.type.js";

export type GetUniqueItemsByArgumentsType<Item> = {
    /** Items to scan from left to right. */
    array: readonly Item[];
    /**
     * Property key or function. Uniqueness uses SameValueZero on its result.
     */
    by: IterateeType<Item>;
    /**
     * Which occurrence to keep.
     * @defaultValue "first"
     */
    keep?: UniqueKeepType;
};
