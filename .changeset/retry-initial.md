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

Fixed: `retry` cancels the body of a `Response` it retries once the next attempt starts, or when an abort or error ends the call, so the connection is freed. The response it returns is never cancelled.

Fixed: `retry`, `withTimeout`, and `createLimiter` throw `RangeError` for a `timeout`, `maximumDelay`, or `interval` above 2147483647 milliseconds. A timer fires that delay after 1 millisecond, so a long timeout aborted at once and a long wait did not wait.

Fixed: `createLimiter` starts the oldest waiting task and drops an aborted one in constant time. A queue of 40,000 tasks no longer takes quadratic time to drain.

Fixed: `createLLMRetry` no longer calls `readBody` for a 2xx response, so a success body stays unread, and a `readBody` that throws, such as `response.json()` on an HTML 429, counts as no body instead of ending the retries with its error.

Added: `createLLMRetry` binds the `llm` preset and a delay taken from `Retry-After`, rate-limit headers, and, when `readBody` is set, a Gemini body.

Fixed: `createLLMRetry` treats a spend-cap or billing-cap error as non-retryable when `readBody` returns a string that mentions the cap, not only when it returns an object. A generic rate-limit string is still retried.

Changed: `getBackoffDelay` now writes a received function as `a function` or `a function named parse`, an array as `an array of length 3`, a plain object as `an object`, and other objects from their constructor name, such as `a Date` or `an Error`. Other thrown errors that name a received value use the same labels. A bigint is still written as `1n`.

Changed: `retry` now throws `retry: expected "options.minimumDelay" to be less than or equal to \`options.maximumDelay\` (500), but received 600.`Other option fields use the same path shape. Positional parameters such as`isRetryableStatus`'s `preset`and`createLimiter.schedule`'s `task` stay unprefixed.

Changed: `getBackoffDelay` and `retry` now throw `getBackoffDelay: expected "attempt" to be a finite integer greater than or equal to 1, but received 0.` Other thrown errors in the package use the same shape. `createRetry` names `createRetry` when a bound option is invalid at creation.
