# Function reference

Every export of `@sgx4u/retry`. Guides for each function are linked from the [package README](./README.md).

A function that takes one value takes it directly. A function that takes several named values takes one flat object.

## Retry

| Function            | Parameters                                                                                                                                                                                                                                                                                                                                                                       | Returns               | Description                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------------ |
| `retry`             | `{ run, retries?: number = 3, minimumDelay?: number = 500, maximumDelay?: number = 30000, factor?: number = 2, jitter?: "full" \| "equal" \| "none" = "full", timeout?: number, maximumElapsedTime?: number, signal?: AbortSignal, respectRetryAfter?: boolean = true, getRetryDelay?, shouldRetry?, onRetry?, random?: () => number, preset?: "default" \| "llm" = "default" }` | `Promise<Value>`      | Runs `run` again after a delay when the attempt fails.             |
| `getBackoffDelay`   | `{ attempt: number, minimumDelay?: number = 500, maximumDelay?: number = 30000, factor?: number = 2, jitter?: "full" \| "equal" \| "none" = "full", random?: () => number }`                                                                                                                                                                                                     | `number`              | Returns the delay before `attempt`, in milliseconds.               |
| `getRetryAfter`     | `source: Response \| Headers \| string \| null \| undefined, options?: { now?: number }`                                                                                                                                                                                                                                                                                         | `number \| undefined` | Returns the `Retry-After` delay in milliseconds.                   |
| `withTimeout`       | `{ run: (signal: AbortSignal) => Promise<Value> \| Value, timeout: number, signal?: AbortSignal }`                                                                                                                                                                                                                                                                               | `Promise<Value>`      | Runs `run` and rejects when `timeout` elapses.                     |
| `createLimiter`     | `{ concurrency?: number = Infinity, maximumCallsPerInterval?: number, interval?: number, maximumQueueLength?: number }`                                                                                                                                                                                                                                                          | `LimiterType`         | Returns a limiter that caps concurrency and how often work starts. |
| `createRetry`       | `CreateRetryOptionsType` (the `retry` fields except `run`)                                                                                                                                                                                                                                                                                                                       | `RetryInstanceType`   | Returns `retry` with `options` bound in as the defaults.           |
| `isRetryableStatus` | `status: number, preset?: "default" \| "llm" = "default"`                                                                                                                                                                                                                                                                                                                        | `boolean`             | Reports whether an HTTP status is retried for `preset`.            |

`run` receives `{ attempt: number, signal: AbortSignal }`. `attempt` starts at 1. `retry` calls `run` at most `retries + 1` times.

`default` retries 408, 429, 500, 502, 503, and 504. `llm` also retries 409 and 529. 403 is not in either list.

## `@sgx4u/retry/rate-limit-headers`

| Function              | Parameters                                                                          | Returns                                          | Description                                                           |
| --------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------ | --------------------------------------------------------------------- |
| `getRateLimitReset`   | `source: Response \| Headers, options?: { now?: number }`                           | `{ delay: number, source: string } \| undefined` | Returns the longest wait any recognized rate-limit header asks for.   |
| `getGeminiRetryDelay` | `body: unknown`                                                                     | `number \| undefined`                            | Returns the Gemini retry delay in milliseconds.                       |
| `createLLMRetry`      | `CreateRetryOptionsType` plus `readBody?: (response: Response) => Promise<unknown>` | `RetryInstanceType`                              | Returns `retry` with the `llm` preset and provider rate-limit delays. |

`getRateLimitReset` never returns a negative delay or `NaN`. `source` is the header name, or `github-minimum-wait` for GitHub's 60 second floor.

## `createRetry`

```ts
function createRetry(options?: CreateRetryOptionsType): RetryInstanceType;
```

A defined field on a later `retry` call replaces the stored default. An omitted field, or one set to `undefined`, keeps the stored default. `run` is supplied on each call. Two instances do not share option objects.

## `createLimiter`

```ts
function createLimiter(options?: CreateLimiterOptionsType): LimiterType;
```

`schedule(task, options?)` runs `task` when both limits allow it. `pendingCount` and `activeCount` are getters. The queue is first in, first out.
