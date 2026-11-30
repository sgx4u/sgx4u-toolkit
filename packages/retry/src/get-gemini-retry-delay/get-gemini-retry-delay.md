# `getGeminiRetryDelay`

Returns the Gemini retry delay in milliseconds.

## Import

```ts
import { getGeminiRetryDelay } from "@sgx4u/retry/rate-limit-headers";
```

## Signature

```ts
function getGeminiRetryDelay(body: unknown): number | undefined;
```

## Parameters

### `body`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A parsed JSON body from a Gemini 429. Gemini sends no rate-limit headers, so the delay lives in `error.details`.

## Examples

```ts
getGeminiRetryDelay({
    error: {
        details: [
            {
                "@type": "type.googleapis.com/google.rpc.RetryInfo",
                retryDelay: "14s",
            },
        ],
    },
});
// 14000
```

## Edge cases

`retryDelay` is a protobuf duration string such as `"14s"` or `"14.306944957s"`. Fractional seconds are rounded to the nearest millisecond. A `QuotaFailure` whose `quotaId` contains `PerDay` returns `undefined`, which means do not retry soon, even when a `RetryInfo` delay is also present. A malformed body, a missing detail, or a duration that is not a string returns `undefined`. The function does not throw.

## Related

- [`getRateLimitReset`](../get-rate-limit-reset/get-rate-limit-reset.md) reads headers. Gemini does not send them.
- [`createLLMRetry`](../create-llm-retry/create-llm-retry.md) calls this when the caller passes `readBody`.
