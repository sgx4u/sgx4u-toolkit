/** How much of the exponential delay is replaced by a random value. */
export type JitterModeType = "full" | "equal" | "none";

/** Arguments for {@link getBackoffDelay}. */
export type GetBackoffDelayOptionsType = {
    /**
     * The 1-based attempt the delay precedes.
     *
     * Attempt 1 is the first call, and its delay is 0. This is the same
     * number `retry` passes to `run`.
     */
    attempt: number;

    /**
     * Delay before attempt 2, in milliseconds, before jitter and the cap.
     *
     * Must not be greater than `maximumDelay`, including its default.
     *
     * @defaultValue 500
     */
    minimumDelay?: number;

    /**
     * Longest delay this function returns, in milliseconds.
     *
     * @defaultValue 30000
     */
    maximumDelay?: number;

    /**
     * Multiplier applied once for each attempt after the second.
     *
     * @defaultValue 2
     */
    factor?: number;

    /**
     * How randomness changes the exponential delay.
     *
     * `"full"` returns `random()` times the capped delay. `"equal"` keeps
     * half and randomizes the other half. `"none"` returns the capped delay.
     *
     * @defaultValue "full"
     */
    jitter?: JitterModeType;

    /**
     * Returns a number from 0 to 1 inclusive.
     *
     * Values outside that range are clamped. The default is `Math.random`.
     *
     * @defaultValue Math.random
     */
    random?: () => number;
};
