# `createLimiter`

Returns a limiter that caps concurrency and how often work starts.

## Import

```ts
import { createLimiter } from "@sgx4u/retry";
```

## Signature

```ts
function createLimiter(options?: CreateLimiterOptionsType): LimiterType;
```

## Parameters

### `concurrency`

- **Type:** `number`
- **Required:** no
- **Default:** `Infinity`
- **Meaning:** Maximum number of tasks running at once. A positive integer, or `Infinity` for no cap.

### `maximumCallsPerInterval`

- **Type:** `number`
- **Required:** no
- **Default:** no rate limit
- **Meaning:** Maximum number of tasks that may start in any rolling `interval`. A positive integer. `interval` is required when this is set.

### `interval`

- **Type:** `number`
- **Required:** when `maximumCallsPerInterval` is set
- **Default:**
- **Meaning:** Length of the rolling window, in milliseconds. A finite number greater than 0 and at most `2147483647` (about 24.8 days), the longest delay a timer accepts.

### `maximumQueueLength`

- **Type:** `number`
- **Required:** no
- **Default:** no queue limit
- **Meaning:** Maximum number of tasks waiting to start. A task that can start immediately does not use a slot. `0` rejects when the task would have to wait.

## Examples

```ts
const limiter = createLimiter({ concurrency: 1 });
await limiter.schedule(async () => "done");
// "done"
```

## Edge cases

The queue is first in, first out. It is not a token bucket and it has no priority. `pendingCount` and `activeCount` are getters. Aborting a queued task removes it and rejects with `signal.reason`. A running task receives that abort on its signal, and the task's own promise decides the result. A full queue rejects with `RangeError`. The message names `maximumQueueLength` and how many tasks are already waiting. An already aborted signal rejects without calling the task. The wake-up timer exists only while something is waiting, and it is cleared when the queue is empty. Each limiter keeps its own queue. A bad option throws `TypeError` or `RangeError` at creation.

## Related

- [`retry`](../retry/retry.md) repeats one piece of work. The limiter decides when work may start.
- [`withTimeout`](../with-timeout/with-timeout.md) bounds how long one call runs.
