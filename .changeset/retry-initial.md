---
"@sgx4u/retry": minor
---

Summary: First release of @sgx4u/retry, for retrying async work with backoff, Retry-After, timeouts, and a rate limit.

Added: `retry` runs an attempt again after a delay. It stops at `retries + 1` calls, honors `Retry-After` as a minimum, and rejects a caller abort without retrying it.

Added: `getBackoffDelay` returns the delay before an attempt. Attempt 1 waits 0. Later attempts grow by `factor` up to `maximumDelay`, then jitter.

Added: `getRetryAfter` returns milliseconds from `retry-after-ms` or `Retry-After`. A past or negative value is 0. Malformed text is `undefined`.

Added: `withTimeout` rejects with a `TimeoutError` `DOMException` and aborts the signal passed to `run`. The timer is cleared on every path.

Added: `createLimiter` caps how many tasks run at once and how many start in a rolling interval. A full queue rejects with `RangeError`. Aborting a queued task removes it.

Added: `createRetry` returns `retry` with the caller's defaults bound in. Instances do not share option objects.

Added: `isRetryableStatus` reports whether a status is retried. `default` includes 408, 429, 500, 502, 503, and 504. `llm` also includes 409 and 529.

Added: `getRateLimitReset`, from `@sgx4u/retry/rate-limit-headers`, returns the longest wait a recognized provider or IETF rate-limit header asks for.

Added: `getGeminiRetryDelay` reads a Gemini `RetryInfo` duration. A per-day quota returns `undefined`.

Added: `createLLMRetry` binds the `llm` preset and a delay taken from `Retry-After`, rate-limit headers, and, when `readBody` is set, a Gemini body.
