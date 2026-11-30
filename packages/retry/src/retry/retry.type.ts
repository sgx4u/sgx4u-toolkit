import type { JitterModeType } from "../get-backoff-delay/get-backoff-delay.type.js";
import type { RetryPresetType } from "../is-retryable-status/is-retryable-status.type.js";

/** Values passed to each attempt. */
export type RetryRunContextType = {
    /**
     * The 1-based attempt count.
     *
     * The first call is 1. This is the same number {@link getBackoffDelay}
     * uses for the delay that preceded the call.
     */
    attempt: number;

    /**
     * Aborts when the caller signal aborts or the attempt timeout fires.
     *
     * Observing this signal is how `run` stops work in progress.
     */
    signal: AbortSignal;
};

/** What an attempt failed with, for the retry hooks. */
export type RetryFailureContextType = {
    /**
     * The value `run` threw.
     *
     * `undefined` when `run` returned a `Response` that counted as a failure.
     */
    error: unknown;

    /**
     * The `Response` `run` returned, when that return value counted as a failure.
     */
    response?: Response;

    /** The 1-based attempt that just failed. */
    attempt: number;
};

/** What {@link retry} reports before it waits. */
export type RetryNotificationType = {
    /**
     * The value `run` threw.
     *
     * `undefined` when the attempt returned a retryable `Response`.
     */
    error: unknown;

    /** The 1-based attempt that just failed. */
    attempt: number;

    /**
     * Milliseconds `retry` will wait before the next attempt.
     *
     * Already capped by `maximumDelay` and `maximumElapsedTime`.
     */
    delay: number;
};

/** Arguments for {@link retry}. */
export type RetryOptionsType<Value> = {
    /**
     * One attempt.
     *
     * Return a `Response` to let the status decide the failure. Throw to
     * fail the attempt with that error. A returned value that is not a
     * `Response` is the success result.
     */
    run: (context: RetryRunContextType) => Promise<Value> | Value;

    /**
     * Extra attempts after the first.
     *
     * `retry` calls `run` at most `retries + 1` times.
     *
     * @defaultValue 3
     */
    retries?: number;

    /**
     * Delay before attempt 2, in milliseconds, before jitter and the cap.
     *
     * Must not be greater than `maximumDelay`, including its default.
     *
     * @defaultValue 500
     */
    minimumDelay?: number;

    /**
     * Longest wait between attempts, in milliseconds.
     *
     * A server-given delay is shortened to this value when it is longer.
     *
     * @defaultValue 30000
     */
    maximumDelay?: number;

    /**
     * Multiplier applied once for each attempt after the second.
     *
     * @defaultValue 2
     */
    factor?: number;

    /**
     * How randomness changes the delay.
     *
     * A server-given delay is a minimum. Jitter is added on top of it and
     * cannot shorten it. `"full"` is the default.
     *
     * @defaultValue "full"
     */
    jitter?: JitterModeType;

    /**
     * Milliseconds before the current attempt is aborted.
     *
     * The attempt signal aborts with a `TimeoutError` `DOMException`.
     * That error is retried unless `shouldRetry` says otherwise. Omit it
     * for no per-attempt limit.
     */
    timeout?: number;

    /**
     * Milliseconds from the start of `retry` for every wait and attempt.
     *
     * No wait is started that would end after this budget. The wait is
     * shortened to the time that remains. An attempt whose `timeout` would
     * end after the budget is not started. Omit it for no total budget.
     */
    maximumElapsedTime?: number;

    /**
     * Aborts the wait and the current attempt.
     *
     * The returned promise rejects with `signal.reason`. That rejection is
     * never retried.
     */
    signal?: AbortSignal;

    /**
     * When true, a `Retry-After` delay is a minimum wait.
     *
     * Jitter is added on top, then `maximumDelay` and the time budget cap
     * the result. Set this to false to ignore the header. A `getRetryDelay`
     * hook still runs.
     *
     * @defaultValue true
     */
    respectRetryAfter?: boolean;

    /**
     * Server-given delay for this failure, in milliseconds.
     *
     * Return `undefined` to fall through to `Retry-After` when
     * `respectRetryAfter` is true. A number is a minimum: jitter is added
     * on top and cannot shorten it. Use this to plug in `getRateLimitReset`.
     */
    getRetryDelay?: (
        context: RetryFailureContextType,
    ) => number | undefined | Promise<number | undefined>;

    /**
     * Decides whether this failure is retried.
     *
     * When omitted, a `Response` is retried when its status is retryable
     * for `preset`, a `TypeError` is retried, and a `TimeoutError`
     * `DOMException` is retried. Anything else is not. A caller abort is
     * never retried, even when this hook returns true.
     */
    shouldRetry?: (
        context: RetryFailureContextType,
    ) => boolean | Promise<boolean>;

    /**
     * Called after a failure is accepted and before the wait.
     *
     * It is not called for the last failure, or when the time budget cannot
     * fit another wait.
     */
    onRetry?: (context: RetryNotificationType) => void;

    /**
     * Returns a number from 0 to 1 inclusive, used for jitter.
     *
     * @defaultValue Math.random
     */
    random?: () => number;

    /**
     * Which status list marks a returned `Response` as a failure.
     *
     * @defaultValue "default"
     */
    preset?: RetryPresetType;
};

/** Defaults stored by {@link createRetry}. `run` stays on each call. */
export type CreateRetryOptionsType = Omit<RetryOptionsType<unknown>, "run">;

/** `retry` with the defaults from {@link createRetry} already applied. */
export type RetryInstanceType = {
    /**
     * Runs `options.run` with the bound defaults.
     *
     * A defined field on `options` replaces the bound value for that call.
     * An omitted field, or one set to `undefined`, keeps the bound value.
     * Two instances do not share option objects.
     */
    retry: <Value>(options: RetryOptionsType<Value>) => Promise<Value>;
};
