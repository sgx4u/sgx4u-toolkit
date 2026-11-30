/** The longest wait a recognized rate-limit header asked for. */
export type RateLimitResetType = {
    /** Milliseconds to wait. Never negative, and never `NaN`. */
    delay: number;

    /**
     * Header or rule that produced `delay`.
     *
     * Provider headers keep their names (`retry-after`,
     * `x-ratelimit-reset-requests`, `RateLimit`, and the Anthropic reset
     * names). `github-minimum-wait` is the 60 second floor used when a
     * GitHub 403 or 429 has no `Retry-After` and no primary reset.
     */
    source: string;
};

/** Clock used to turn a reset timestamp into a delay. */
export type GetRateLimitResetOptionsType = {
    /**
     * Milliseconds since the Unix epoch.
     *
     * @defaultValue Date.now()
     */
    now?: number;
};
