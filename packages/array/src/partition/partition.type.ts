import type { PredicateType } from "../types/iteratee.type.js";

export type PartitionParamsType<Item> = {
    array: readonly Item[];
    /** Function that chooses the first bucket. */
    predicate: PredicateType<Item>;
};
