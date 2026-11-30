/** Limits stored by {@link createLimiter}. */
export type CreateLimiterOptionsType = {
    /**
     * Maximum number of tasks running at once.
     *
     * `Infinity` means no concurrency cap.
     *
     * @defaultValue Infinity
     */
    concurrency?: number;

    /**
     * Maximum number of tasks that may start in any rolling `interval`.
     *
     * Omit it for no rate limit. `interval` is then required.
     */
    maximumCallsPerInterval?: number;

    /**
     * Length of the rolling window, in milliseconds.
     *
     * Required when `maximumCallsPerInterval` is set. Ignored otherwise.
     */
    interval?: number;

    /**
     * Maximum number of tasks waiting to start.
     *
     * A task that can start immediately does not use a queue slot. `0`
     * rejects when the task would have to wait. Omit it for no limit.
     */
    maximumQueueLength?: number;
};

/** Per-call options for {@link LimiterType.schedule}. */
export type LimiterScheduleOptionsType = {
    /**
     * Aborts a queued task and rejects with `signal.reason`.
     *
     * A running task receives this abort on the signal passed to it.
     */
    signal?: AbortSignal;
};

/** A concurrency cap and a rolling-interval cap, first in, first out. */
export type LimiterType = {
    /**
     * Runs `task` when both limits allow it.
     *
     * The signal passed to `task` aborts when `options.signal` aborts.
     * Queued tasks are removed and rejected with that reason. A full queue
     * rejects with `RangeError`.
     */
    schedule: <Value>(
        task: (signal: AbortSignal) => Promise<Value> | Value,
        options?: LimiterScheduleOptionsType,
    ) => Promise<Value>;

    /** Tasks accepted and not yet started. */
    readonly pendingCount: number;

    /** Tasks whose `task` function has been called and has not settled. */
    readonly activeCount: number;
};
