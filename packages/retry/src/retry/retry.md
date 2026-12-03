# `retry`

Runs `run` again after a delay when the attempt fails.

## Import

```ts
import { retry } from "@sgx4u/retry";
```

## Signature

```ts
function retry<Value>(options: RetryOptionsType<Value>): Promise<Value>;
```

## Parameters

### `run`

- **Type:** `(context: RetryRunContextType) => Promise<Value> | Value`
- **Required:** yes
- **Default:**
- **Meaning:** One attempt. `context.attempt` starts at 1. `context.signal` aborts when the caller signal aborts or the attempt timeout fires. Return a `Response` to let the status decide the failure. Throw to fail with that error. Any other return value is success.

### `retries`

- **Type:** `number`
- **Required:** no
- **Default:** `3`
- **Meaning:** Extra attempts after the first. `run` is called at most `retries + 1` times. A non-negative integer.

### `minimumDelay`

- **Type:** `number`
- **Required:** no
- **Default:** `500`
- **Meaning:** Delay before attempt 2, in milliseconds, before jitter and the cap. Must not be greater than `maximumDelay`.

### `maximumDelay`

- **Type:** `number`
- **Required:** no
- **Default:** `30000`
- **Meaning:** Longest wait between attempts, in milliseconds. A server-given delay longer than this is shortened to it. At most `2147483647` (about 24.8 days), the longest delay a timer accepts.

### `factor`

- **Type:** `number`
- **Required:** no
- **Default:** `2`
- **Meaning:** Multiplier applied once for each attempt after the second. A finite number greater than 0.

### `jitter`

- **Type:** `"full" | "equal" | "none"`
- **Required:** no
- **Default:** `"full"`
- **Meaning:** How randomness changes the delay. A server-given delay is a minimum. Jitter is added on top of it and cannot shorten it.

### `timeout`

- **Type:** `number`
- **Required:** no
- **Default:** no per-attempt limit
- **Meaning:** Milliseconds before the attempt signal aborts with a `TimeoutError` `DOMException`. That error is retried unless `shouldRetry` says otherwise. At most `2147483647`, the longest delay a timer accepts.

### `maximumElapsedTime`

- **Type:** `number`
- **Required:** no
- **Default:** no total budget
- **Meaning:** Milliseconds from the start of `retry`. A wait is shortened so it ends inside the budget. An attempt whose `timeout` would end after the budget does not start.

### `signal`

- **Type:** `AbortSignal`
- **Required:** no
- **Default:**
- **Meaning:** Aborts the wait and the current attempt. The promise rejects with `signal.reason` and that rejection is never retried.

### `respectRetryAfter`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** When true, a `Retry-After` delay is a minimum wait. Set false to ignore the header. `getRetryDelay` still runs.

### `getRetryDelay`

- **Type:** `(context: RetryFailureContextType) => number | undefined | Promise<number | undefined>`
- **Required:** no
- **Default:** only `getRetryAfter` is used
- **Meaning:** A server-given delay for this failure. `undefined` falls through to `Retry-After`. A number is a minimum: jitter is added on top.

### `shouldRetry`

- **Type:** `(context: RetryFailureContextType) => boolean | Promise<boolean>`
- **Required:** no
- **Default:** retryable statuses, a `TypeError`, and a `TimeoutError`
- **Meaning:** Replaces the default decision. A caller abort is never retried, even when this returns true.

### `onRetry`

- **Type:** `(context: RetryNotificationType) => void`
- **Required:** no
- **Default:**
- **Meaning:** Called after a failure is accepted and before the wait. Not called for the last failure, or when the budget cannot fit another wait. `error` is `undefined` when the attempt returned a retryable `Response`.

### `random`

- **Type:** `() => number`
- **Required:** no
- **Default:** `Math.random`
- **Meaning:** Returns a number from 0 to 1 inclusive, used for jitter.

### `preset`

- **Type:** `"default" | "llm"`
- **Required:** no
- **Default:** `"default"`
- **Meaning:** Which status list marks a returned `Response` as a failure.

## Examples

```ts
await retry({
    run: async ({ attempt }) => {
        if (attempt < 2) throw new TypeError("fetch failed");
        return "done";
    },
    retries: 2,
    minimumDelay: 0,
    jitter: "none",
});
// "done"
```

## Edge cases

`retries` of 0 calls `run` once. When the attempts run out, the last error is rethrown, or the last `Response` is returned. The promise is never fulfilled with `undefined` for that reason. A caller abort rejects with `signal.reason` and is not retried. A negative or non-integer `retries`, a non-finite delay, a `factor` that is not greater than 0, a `minimumDelay` greater than `maximumDelay`, an array or other non-object `options`, or an option of the wrong type throws `TypeError` or `RangeError`. The message names the argument and the received value. `getRetryDelay` returning a negative number or `NaN` throws `RangeError`. `shouldRetry` returning a non-boolean throws `TypeError`. A `timeout` or `maximumDelay` above `2147483647` throws `RangeError`, because a timer would fire it after 1 millisecond instead.

When `run` returns a `Response` that is retried, the body of that response is cancelled as the next attempt starts, so its connection is freed. The `Response` that `retry` returns is never cancelled. That is the last one when the attempts run out, the successful one, or the failure that ends the retries. Read a body you need inside `shouldRetry` or `getRetryDelay` (clone it first if you also need it afterwards).

## Related

- [`getBackoffDelay`](../get-backoff-delay/get-backoff-delay.md) computes one delay without running anything.
- [`withTimeout`](../with-timeout/with-timeout.md) applies one timeout and does not retry.
- [`createRetry`](../create-retry/create-retry.md) binds these defaults once.
- [`createLLMRetry`](../create-llm-retry/create-llm-retry.md) adds provider rate-limit headers.
