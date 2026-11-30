# `getRateLimitReset`

Returns the longest wait any recognized rate-limit header asks for.

## Import

```ts
import { getRateLimitReset } from "@sgx4u/retry/rate-limit-headers";
```

## Signature

```ts
function getRateLimitReset(
    source: Response | Headers,
    options?: GetRateLimitResetOptionsType,
): RateLimitResetType | undefined;
```

## Parameters

### `source`

- **Type:** `Response | Headers`
- **Required:** yes
- **Default:**
- **Meaning:** A response or its headers. The 60 second GitHub floor needs a `Response`, because it depends on the status code.

### `now`

- **Type:** `number`
- **Required:** no
- **Default:** `Date.now()` on each call
- **Meaning:** Milliseconds since the Unix epoch, used for timestamps and epoch resets.

## Examples

```ts
getRateLimitReset(new Headers({ "x-ratelimit-reset-requests": "1s" }), {
    now: 0,
});
// { delay: 1000, source: "x-ratelimit-reset-requests" }

getRateLimitReset(new Headers({ ratelimit: '"default";a=0;w=30' }), {
    now: 0,
});
// { delay: 30000, source: "RateLimit" }
```

## Edge cases

OpenAI and Groq send Go-style durations on `x-ratelimit-reset-requests`, `x-ratelimit-reset-tokens`, and `x-ratelimit-reset-project-tokens`. Anthropic sends RFC 3339 timestamps on `anthropic-ratelimit-requests-reset`, `anthropic-ratelimit-tokens-reset`, `anthropic-ratelimit-input-tokens-reset`, and `anthropic-ratelimit-output-tokens-reset`. A past timestamp is 0. GitHub's `x-ratelimit-reset` is UTC epoch seconds, and it counts only when `x-ratelimit-remaining` is `0`. A GitHub 403 or 429 that has neither that reset nor `Retry-After` waits 60 seconds, reported as `github-minimum-wait`. The GitHub markers are `x-github-request-id`, `x-github-media-type`, `x-ratelimit-resource`, `x-ratelimit-used`, `x-ratelimit-remaining`, `x-ratelimit-reset`, and `x-ratelimit-limit`, so a bare 403 from another provider is not given that minute. IETF `RateLimit` and `RateLimit-Policy` wait the longer of `w` and `t` seconds when `a` or `r` is 0. Mistral documents no reset header, so only `Retry-After` is read for it. A clock duration with a non-zero calendar unit is ignored. The delay is never negative and never `NaN`. A source with no recognized header returns `undefined`. `now` that is not finite throws `RangeError`.

## Related

- [`getRetryAfter`](../get-retry-after/get-retry-after.md) reads only `Retry-After` and `retry-after-ms`.
- [`getGeminiRetryDelay`](../get-gemini-retry-delay/get-gemini-retry-delay.md) reads a Gemini body, which has no rate-limit headers.
- [`createLLMRetry`](../create-llm-retry/create-llm-retry.md) uses the longest of these waits.
