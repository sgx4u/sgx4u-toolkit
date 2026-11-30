import type { PredicateType } from "../types/iteratee.type.js";

export type PartitionArgumentsType<Item> = {
    /** Items to split. */
    array: readonly Item[];
    /** Function that chooses the first bucket. */
    predicate: PredicateType<Item>;
};
