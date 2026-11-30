/** Arguments for {@link withTimeout}. */
export type WithTimeoutOptionsType<Value> = {
    /**
     * Work that should stop when `signal` aborts.
     *
     * The signal aborts on the timeout and when the caller signal aborts.
     */
    run: (signal: AbortSignal) => Promise<Value> | Value;

    /**
     * Milliseconds before the attempt is aborted.
     *
     * `0` aborts before `run` can succeed. The rejection is a `TimeoutError`
     * `DOMException`, the same error `AbortSignal.timeout` produces.
     */
    timeout: number;

    /**
     * Aborts the attempt and rejects with `signal.reason`.
     *
     * A caller abort is not turned into a timeout error.
     */
    signal?: AbortSignal;
};
