# `createRetry`

Returns `retry` with `options` bound in as the defaults.

## Import

```ts
import { createRetry } from "@sgx4u/retry";
```

## Signature

```ts
function createRetry(options?: CreateRetryOptionsType): RetryInstanceType;
```

## Parameters

`options` uses the same fields as `retry`, except `run`, which each call supplies. A defined field on a later call replaces the stored default for that call. An omitted field, or one set to `undefined`, keeps the stored default.

### `retries`

- **Type:** `number`
- **Required:** no
- **Default:** `3`
- **Meaning:** Extra attempts after the first.

### `minimumDelay`

- **Type:** `number`
- **Required:** no
- **Default:** `500`
- **Meaning:** Delay before attempt 2, in milliseconds, before jitter and the cap.

### `maximumDelay`

- **Type:** `number`
- **Required:** no
- **Default:** `30000`
- **Meaning:** Longest wait between attempts, in milliseconds.

### `factor`

- **Type:** `number`
- **Required:** no
- **Default:** `2`
- **Meaning:** Multiplier applied once for each attempt after the second.

### `jitter`

- **Type:** `"full" | "equal" | "none"`
- **Required:** no
- **Default:** `"full"`
- **Meaning:** How randomness changes the delay.

### `timeout`

- **Type:** `number`
- **Required:** no
- **Default:** no per-attempt limit
- **Meaning:** Milliseconds before the attempt signal aborts.

### `maximumElapsedTime`

- **Type:** `number`
- **Required:** no
- **Default:** no total budget
- **Meaning:** Milliseconds from the start of each `retry` call.

### `signal`

- **Type:** `AbortSignal`
- **Required:** no
- **Default:**
- **Meaning:** Usually passed per call. A bound signal aborts every call that does not replace it.

### `respectRetryAfter`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** When true, a `Retry-After` delay is a minimum wait.

### `getRetryDelay`

- **Type:** `(context: RetryFailureContextType) => number | undefined | Promise<number | undefined>`
- **Required:** no
- **Default:**
- **Meaning:** Server-given delay used when a call does not pass its own hook.

### `shouldRetry`

- **Type:** `(context: RetryFailureContextType) => boolean | Promise<boolean>`
- **Required:** no
- **Default:** retryable statuses, a `TypeError`, and a `TimeoutError`
- **Meaning:** Replaces the default decision when a call does not pass its own hook.

### `onRetry`

- **Type:** `(context: RetryNotificationType) => void`
- **Required:** no
- **Default:**
- **Meaning:** Called before each wait when a call does not pass its own listener.

### `random`

- **Type:** `() => number`
- **Required:** no
- **Default:** `Math.random`
- **Meaning:** Source of jitter.

### `preset`

- **Type:** `"default" | "llm"`
- **Required:** no
- **Default:** `"default"`
- **Meaning:** Which status list marks a returned `Response` as a failure.

## Examples

```ts
const limited = createRetry({ retries: 1, jitter: "none", minimumDelay: 0 });
await limited.retry({
    run: async () => "done",
});
// "done"
```

## Edge cases

Validation runs at creation. A bad option throws `TypeError` or `RangeError` before the instance is returned. Two instances do not share option objects, and nothing is written to module state. The package `retry` keeps its own defaults. An explicit `undefined` on a later call does not erase a bound value.

## Related

- [`retry`](../retry/retry.md) is the function the instance calls.
- [`createLLMRetry`](../create-llm-retry/create-llm-retry.md) binds the `llm` preset and provider delays.
