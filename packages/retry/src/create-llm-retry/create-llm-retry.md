# `createLLMRetry`

Returns `retry` with the `llm` preset and provider rate-limit delays.

## Import

```ts
import { createLLMRetry } from "@sgx4u/retry/rate-limit-headers";
```

## Signature

```ts
function createLLMRetry(options?: CreateLLMRetryOptionsType): RetryInstanceType;
```

## Parameters

The fields of `createRetry` apply. `preset` is always `"llm"`, even when the caller passes another value. A field on a later `retry` call replaces the bound one, including `shouldRetry` and `getRetryDelay`.

### `readBody`

- **Type:** `(response: Response) => Promise<unknown>`
- **Required:** no
- **Default:**
- **Meaning:** Reads a failed response body once per `Response` object. It is never called for a 2xx response, so a successful body, which is often a stream, is left unread. A reader that throws or rejects, such as `response.json()` on an HTML error page, counts as no body: the headers still decide, and the retries go on. Read `response.clone()`, because the last failed response is returned to the caller when the attempts run out. Used for a Gemini `RetryInfo` delay and for an Anthropic spend-cap 429, which sends no reset header. The spend-cap check accepts an object or a string body, including text/plain or HTML. Omit it to decide from headers only.

### `respectRetryAfter`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** When true, the delay is the longest of `Retry-After`, `getRateLimitReset`, and a Gemini delay. When false, only `Retry-After` and `retry-after-ms` are ignored, the same as plain `retry`. Provider reset headers and a Gemini delay still count, and a caller `getRetryDelay` still runs.

### `getRetryDelay`

- **Type:** `(context: RetryFailureContextType) => number | undefined | Promise<number | undefined>`
- **Required:** no
- **Default:**
- **Meaning:** Included in the longest wait when it returns a number. It does not replace the provider delay.

### `shouldRetry`

- **Type:** `(context: RetryFailureContextType) => boolean | Promise<boolean>`
- **Required:** no
- **Default:** the `llm` decision described below
- **Meaning:** Replaces that decision when provided.

## Examples

```ts
const client = createLLMRetry({
    retries: 1,
    minimumDelay: 0,
    jitter: "none",
});
await client.retry({
    run: async ({ attempt }) => {
        if (attempt === 1) return new Response(null, { status: 529 });
        return "done";
    },
});
// "done"
```

## Edge cases

The default decision retries the `llm` statuses, a 403 whose headers ask for a wait, a network `TypeError`, and a `TimeoutError`. A Gemini per-day quota is not retried. An Anthropic 429 whose body mentions a spend limit, credit balance, or billing, and whose headers give no delay, is not retried. That body may be an object or a string, including text/plain or HTML. That spend-cap check needs `readBody`. Without it, a headerless 429 is still retried, because the status alone cannot tell a spend cap from a rate limit. A provider reset longer than `maximumDelay` is shortened to `maximumDelay`. Raise `maximumDelay` when a reset can be longer than 30 seconds. A bad option throws `TypeError` or `RangeError` at creation.

## Related

- [`createRetry`](../create-retry/create-retry.md) binds defaults without reading provider headers.
- [`getRateLimitReset`](../get-rate-limit-reset/get-rate-limit-reset.md) is the header half of the delay.
- [`getGeminiRetryDelay`](../get-gemini-retry-delay/get-gemini-retry-delay.md) is the Gemini body half.
