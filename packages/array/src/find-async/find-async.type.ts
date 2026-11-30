export type FindAsyncArgumentsType<Item> = {
    /** The array is not mutated. */
    array: readonly Item[];
    /**
     * Reports whether an item is the match. It may return a promise.
     */
    predicate: (
        item: Item,
        index: number,
        array: readonly Item[],
    ) => boolean | Promise<boolean>;
    /**
     * Maximum number of predicate calls in flight.
     * @defaultValue Infinity
     */
    concurrency?: number;
    /**
     * Aborts before new work starts. Work already in flight is not cancelled.
     * An abort rejects with `signal.reason`.
     */
    signal?: AbortSignal;
    /**
     * When true, the first predicate failure rejects the promise.
     * @defaultValue true
     */
    stopOnError?: boolean;
};
