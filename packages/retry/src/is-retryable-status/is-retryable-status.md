# `isRetryableStatus`

Reports whether an HTTP status is retried for `preset`.

## Import

```ts
import { isRetryableStatus } from "@sgx4u/retry";
```

## Signature

```ts
function isRetryableStatus(status: number, preset?: RetryPresetType): boolean;
```

## Parameters

### `status`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** An HTTP status code. A non-integer returns `false`.

### `preset`

- **Type:** `"default" | "llm"`
- **Required:** no
- **Default:** `"default"`
- **Meaning:** `default` retries 408, 429, 500, 502, 503, and 504. `llm` also retries 409 and Anthropic's 529 overloaded status.

## Examples

```ts
isRetryableStatus(429);
// true

isRetryableStatus(409, "llm");
// true

isRetryableStatus(403);
// false
```

## Edge cases

403 is not retried here. GitHub uses 403 for some rate limits, and that decision needs the rate-limit headers from `getRateLimitReset`. A non-integer, `NaN`, or a non-number returns `false`. An unknown `preset` throws `TypeError`. The message names `preset` and the received value.

## Related

- [`retry`](../retry/retry.md) uses this when `run` returns a `Response` and `shouldRetry` is omitted.
- [`getRateLimitReset`](../get-rate-limit-reset/get-rate-limit-reset.md) reports a wait for a GitHub 403 that this function leaves as `false`.
