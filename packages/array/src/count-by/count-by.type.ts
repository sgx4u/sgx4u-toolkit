import type { IterateeType } from "../types/iteratee.type.js";

export type CountByParamsType<Item> = {
    array: readonly Item[];
    /** Property key or function that chooses the bucket. */
    by: IterateeType<Item>;
};
