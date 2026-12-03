# `withTimeout`

Runs `run` and rejects when `timeout` elapses.

## Import

```ts
import { withTimeout } from "@sgx4u/retry";
```

## Signature

```ts
function withTimeout<Value>(
    options: WithTimeoutOptionsType<Value>,
): Promise<Value>;
```

## Parameters

### `run`

- **Type:** `(signal: AbortSignal) => Promise<Value> | Value`
- **Required:** yes
- **Default:**
- **Meaning:** The attempt. `signal` aborts on the timeout and when the caller signal aborts.

### `timeout`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Milliseconds before the attempt is aborted. `0` aborts before `run` can succeed. At most `2147483647` (about 24.8 days), the longest delay a timer accepts; a larger value throws `RangeError`.

### `signal`

- **Type:** `AbortSignal`
- **Required:** no
- **Default:**
- **Meaning:** Aborts the attempt and rejects with `signal.reason`. A caller abort is not turned into a timeout error.

## Examples

```ts
await withTimeout({ run: async () => "done", timeout: 1_000 });
// "done"
```

## Edge cases

The rejection is a `TimeoutError` `DOMException`, the same error `AbortSignal.timeout` produces, and the signal passed to `run` is aborted. The timer is cleared when the attempt settles, including when `run` throws. An already aborted caller signal rejects with `signal.reason`. A negative or non-finite `timeout` throws `RangeError`. `run` that is not a function, or a `signal` that is not an `AbortSignal`, throws `TypeError`.

## Related

- [`retry`](../retry/retry.md) uses the same timeout error and then tries again.
- [`createLimiter`](../create-limiter/create-limiter.md) limits how many calls start, not how long one call runs.
