import type { PredicateType } from "../types/iteratee.type.js";

export type PartitionByArgumentsType<Item> = {
    /** Items to place into the first matching bucket. */
    array: readonly Item[];
    /** Predicates, tested from left to right. */
    predicates: readonly PredicateType<Item>[];
};
