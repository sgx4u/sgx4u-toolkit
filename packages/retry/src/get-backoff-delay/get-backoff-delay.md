# `getBackoffDelay`

Returns the delay before `attempt`, in milliseconds.

## Import

```ts
import { getBackoffDelay } from "@sgx4u/retry";
```

## Signature

```ts
function getBackoffDelay(options: GetBackoffDelayOptionsType): number;
```

## Parameters

### `attempt`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The 1-based attempt the delay precedes. Attempt 1 is the first call, and its delay is 0. The same number `retry` passes to `run`.

### `minimumDelay`

- **Type:** `number`
- **Required:** no
- **Default:** `500`
- **Meaning:** Delay before attempt 2, before jitter and the cap. Must not be greater than `maximumDelay`.

### `maximumDelay`

- **Type:** `number`
- **Required:** no
- **Default:** `30000`
- **Meaning:** Longest delay this function returns.

### `factor`

- **Type:** `number`
- **Required:** no
- **Default:** `2`
- **Meaning:** Multiplier applied once for each attempt after the second.

### `jitter`

- **Type:** `"full" | "equal" | "none"`
- **Required:** no
- **Default:** `"full"`
- **Meaning:** `"full"` returns `random()` times the capped delay. `"equal"` keeps half and randomizes the other half. `"none"` returns the capped delay.

### `random`

- **Type:** `() => number`
- **Required:** no
- **Default:** `Math.random`
- **Meaning:** Returns a number from 0 to 1 inclusive. Values outside that range are clamped.

## Examples

```ts
getBackoffDelay({ attempt: 1, jitter: "none" });
// 0

getBackoffDelay({ attempt: 3, jitter: "none" });
// 1000

getBackoffDelay({
    attempt: 3,
    minimumDelay: 100,
    factor: 2,
    jitter: "full",
    random: () => 0.25,
});
// 50
```

## Edge cases

The delay before attempt 2 is `minimumDelay`. Later attempts use `minimumDelay * factor^(attempt - 2)`, then the cap, then jitter. The result stays inside 0 and `maximumDelay` inclusive. A product that overflows is the cap. `options` is not modified. The same options return the same delay when `random` does. `attempt` below 1, a fractional `attempt`, a negative delay, a `minimumDelay` greater than `maximumDelay`, or a `factor` that is not greater than 0 throws `RangeError`. A value of the wrong type, or `options` that is not a plain object (an array included), throws `TypeError`. `random` returning a non-finite number throws `RangeError`.

## Related

- [`retry`](../retry/retry.md) waits this long between attempts, unless a server delay is longer.
- [`getRetryAfter`](../get-retry-after/get-retry-after.md) reads a delay the server asked for.
