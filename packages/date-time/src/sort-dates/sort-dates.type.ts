import type { DateInputType } from "../types/date-input.type.js";

export type SortDatesArgumentsType = {
    dates: readonly DateInputType[];
    /**
     * Oldest first, or newest first.
     *
     * @defaultValue `"ascending"`
     */
    order?: "ascending" | "descending";
};
