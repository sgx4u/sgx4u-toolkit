/** Clock used to turn an HTTP date into a delay. */
export type GetRetryAfterOptionsType = {
    /**
     * Milliseconds since the Unix epoch.
     *
     * Read on each call when omitted, so a test can pin the instant.
     *
     * @defaultValue Date.now()
     */
    now?: number;
};
