/**
 * One sliding window and the value computed from its items.
 *
 * `start` is the index of the first item. `end` is the index one past the
 * last item, so the window is `items` from `start` inclusive to `end`
 * exclusive.
 */
export type WindowAggregateType<Item, Result> = {
    /** Index of the first item in the window. */
    start: number;
    /** Index one past the last item in the window. */
    end: number;
    /** The items in this window. This is a new array. */
    items: Item[];
    /** The value computed from the window. */
    value: Result;
};

/**
 * One histogram bin.
 *
 * Every bin except the last is half-open: `start <= value < end`. The last
 * bin is closed on the right: `start <= value <= end`.
 */
export type HistogramBinType<Item> = {
    /** Left edge of the bin. Inclusive. */
    start: number;
    /** Right edge of the bin. Exclusive, except on the last bin. */
    end: number;
    /** How many values fell in the bin. */
    count: number;
    /** The items that fell in the bin. */
    items: Item[];
};
