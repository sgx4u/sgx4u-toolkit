/**
 * Status codes retried for the `default` preset.
 *
 * 408, 429, and the usual gateway failures. 403 is not in this set:
 * GitHub uses 403 for some rate limits, and that decision needs the
 * rate-limit headers.
 */
export const defaultRetryableStatuses: ReadonlySet<number> = new Set([
    408, 429, 500, 502, 503, 504,
]);

/**
 * Status codes retried for the `llm` preset.
 *
 * Adds 409 and Anthropic's 529 overloaded status to the default set.
 */
export const llmRetryableStatuses: ReadonlySet<number> = new Set([
    408, 409, 429, 500, 502, 503, 504, 529,
]);
