import { getBackoffDelay } from "../get-backoff-delay/get-backoff-delay.js";
import type { JitterModeType } from "../get-backoff-delay/get-backoff-delay.type.js";
import { getRetryAfter } from "../get-retry-after/get-retry-after.js";
import { isRetryableStatus } from "../is-retryable-status/is-retryable-status.js";
import type { RetryPresetType } from "../is-retryable-status/is-retryable-status.type.js";
import {
    defaultBackoffFactor,
    defaultMaximumDelayMilliseconds,
    defaultMinimumDelayMilliseconds,
    defaultRetryCount,
    maximumTimerDelayMilliseconds,
} from "../constants/retry-defaults.constants.js";
import {
    assertDelayRange,
    assertNonNegativeInteger,
    assertNonNegativeNumber,
    assertPositiveNumber,
} from "../utils/assert-number.util.js";
import {
    createAbortScope,
    createTimeoutError,
    isTimeoutError,
    runWithAbort,
} from "../utils/abort-scope.util.js";
import { rangeError, typeError } from "../utils/errors.util.js";
import { isResponse } from "../utils/header-source.util.js";
import type {
    CreateRetryOptionsType,
    RetryFailureContextType,
    RetryOptionsType,
} from "./retry.type.js";

type AttemptFailureType =
    | { error: unknown; response?: undefined }
    | { response: Response; error?: undefined };

type ResolvedRetrySettingsType<Value> = {
    run: RetryOptionsType<Value>["run"];
    retries: number;
    minimumDelay: number;
    maximumDelay: number;
    factor: number;
    jitter: JitterModeType;
    timeout: number | undefined;
    maximumElapsedTime: number | undefined;
    signal: AbortSignal | undefined;
    respectRetryAfter: boolean;
    getRetryDelay: RetryOptionsType<Value>["getRetryDelay"];
    shouldRetry: RetryOptionsType<Value>["shouldRetry"];
    onRetry: RetryOptionsType<Value>["onRetry"];
    random: () => number;
    preset: RetryPresetType;
};

/**
 * Runs `run` again after a delay when the attempt fails.
 *
 * `run` is called at most `retries + 1` times. A returned `Response` fails
 * the attempt when its status is retryable for `preset`, or when
 * `shouldRetry` returns true. A thrown `TypeError` (the error `fetch`
 * uses for a network failure) and a `TimeoutError` `DOMException` are
 * retried by default. The caller's own abort rejects with `signal.reason`
 * and is never retried. When the attempts run out, the last error is
 * rethrown, or the last `Response` is returned. The result is never
 * `undefined` for that reason.
 *
 * A server-given delay, from `Retry-After` or `getRetryDelay`, is a
 * minimum. Jitter is added on top of it and cannot shorten it.
 * `maximumDelay` and `maximumElapsedTime` can.
 *
 * @throws {@link TypeError} When `options` is not an object, or an option has the wrong type.
 * @throws {@link RangeError} When a number option is out of range, `minimumDelay` is greater than `maximumDelay`, or `getRetryDelay` returns a value that is not a finite number.
 * @example
 * await retry({ run: async () => "done", retries: 0 }); // "done"
 */
export function retry<Value>(options: RetryOptionsType<Value>): Promise<Value> {
    const settings = resolveRetrySettings(options, "retry");
    return executeRetry(settings);
}

function resolveRetrySettings<Value>(
    options: RetryOptionsType<Value>,
    functionName: string,
): ResolvedRetrySettingsType<Value> {
    if (
        options === null ||
        typeof options !== "object" ||
        Array.isArray(options)
    ) {
        throw typeError({
            functionName,
            name: "options",
            requirement: "an object",
            received: options,
        });
    }

    if (typeof options.run !== "function") {
        throw typeError({
            functionName,
            name: "options.run",
            requirement: "a function",
            received: options.run,
        });
    }

    const retries =
        options.retries === undefined
            ? defaultRetryCount
            : assertNonNegativeInteger({
                  functionName,
                  name: "options.retries",
                  value: options.retries,
              });
    const minimumDelay =
        options.minimumDelay === undefined
            ? defaultMinimumDelayMilliseconds
            : assertNonNegativeNumber({
                  functionName,
                  name: "options.minimumDelay",
                  value: options.minimumDelay,
              });
    const maximumDelay =
        options.maximumDelay === undefined
            ? defaultMaximumDelayMilliseconds
            : assertNonNegativeNumber({
                  functionName,
                  name: "options.maximumDelay",
                  value: options.maximumDelay,
                  maximum: maximumTimerDelayMilliseconds,
              });
    assertDelayRange({ functionName, minimumDelay, maximumDelay });

    const factor =
        options.factor === undefined
            ? defaultBackoffFactor
            : assertPositiveNumber({
                  functionName,
                  name: "options.factor",
                  value: options.factor,
              });
    const jitter = readJitter(options.jitter, functionName);
    const timeout =
        options.timeout === undefined
            ? undefined
            : assertNonNegativeNumber({
                  functionName,
                  name: "options.timeout",
                  value: options.timeout,
                  maximum: maximumTimerDelayMilliseconds,
              });
    const maximumElapsedTime =
        options.maximumElapsedTime === undefined
            ? undefined
            : assertNonNegativeNumber({
                  functionName,
                  name: "options.maximumElapsedTime",
                  value: options.maximumElapsedTime,
              });

    if (
        options.signal !== undefined &&
        !(options.signal instanceof AbortSignal)
    ) {
        throw typeError({
            functionName,
            name: "options.signal",
            requirement: "an AbortSignal",
            received: options.signal,
        });
    }

    if (
        options.respectRetryAfter !== undefined &&
        typeof options.respectRetryAfter !== "boolean"
    ) {
        throw typeError({
            functionName,
            name: "options.respectRetryAfter",
            requirement: "a boolean",
            received: options.respectRetryAfter,
        });
    }

    assertOptionalFunction({
        functionName,
        name: "options.getRetryDelay",
        value: options.getRetryDelay,
    });
    assertOptionalFunction({
        functionName,
        name: "options.shouldRetry",
        value: options.shouldRetry,
    });
    assertOptionalFunction({
        functionName,
        name: "options.onRetry",
        value: options.onRetry,
    });

    const random = options.random ?? Math.random;
    if (typeof random !== "function") {
        throw typeError({
            functionName,
            name: "options.random",
            requirement: "a function",
            received: random,
        });
    }

    const preset = readPreset(options.preset, functionName);

    return {
        run: options.run,
        retries,
        minimumDelay,
        maximumDelay,
        factor,
        jitter,
        timeout,
        maximumElapsedTime,
        signal: options.signal,
        respectRetryAfter: options.respectRetryAfter ?? true,
        getRetryDelay: options.getRetryDelay,
        shouldRetry: options.shouldRetry,
        onRetry: options.onRetry,
        random,
        preset,
    };
}

/**
 * Checks `options` the same way `retry` does, without calling `run`.
 *
 * `createRetry` uses this so a bad default throws at creation.
 */
export function validateRetryOptions(
    options: CreateRetryOptionsType,
    functionName: string,
): void {
    resolveRetrySettings(
        {
            ...options,
            run: () => undefined,
        },
        functionName,
    );
}

async function executeRetry<Value>(
    settings: ResolvedRetrySettingsType<Value>,
): Promise<Value> {
    const startedAt = Date.now();
    let lastFailure: AttemptFailureType | undefined;

    try {
        for (let attempt = 1; ; attempt += 1) {
            if (settings.signal?.aborted) throw settings.signal.reason;

            if (!attemptFitsBudget(settings, startedAt)) {
                return settleExhausted(lastFailure);
            }

            // The next attempt replaces the last failure, so its response
            // can no longer be returned. Cancelling its body frees the
            // connection instead of leaving it to the garbage collector.
            discardResponse(lastFailure);

            const outcome = await runAttempt({ settings, attempt });
            if (outcome.kind === "value") return outcome.value;
            if (outcome.kind === "abort") throw outcome.reason;

            lastFailure = outcome.failure;
            if (!outcome.retryable || attempt > settings.retries) {
                return settleExhausted(lastFailure);
            }
            if (settings.signal?.aborted) throw settings.signal.reason;

            const delay = await delayBeforeNextAttempt({
                settings,
                attempt,
                failure: outcome.failure,
                startedAt,
            });
            if (delay === undefined) return settleExhausted(lastFailure);

            settings.onRetry?.({
                error: outcome.failure.error,
                attempt,
                delay,
            });
            await waitForDelay(delay, settings.signal);
        }
    } catch (error) {
        // A throw means the last response is not returned either.
        discardResponse(lastFailure);
        throw error;
    }
}

function discardResponse(failure: AttemptFailureType | undefined): void {
    // A body that is already read or locked rejects the cancel. That is
    // fine: there is nothing left to free.
    failure?.response?.body?.cancel().catch(() => undefined);
}

function readJitter(
    jitter: JitterModeType | undefined,
    functionName: string,
): JitterModeType {
    if (jitter === undefined) return "full";
    if (jitter === "full" || jitter === "equal" || jitter === "none") {
        return jitter;
    }

    throw typeError({
        functionName,
        name: "options.jitter",
        requirement: '"full", "equal", or "none"',
        received: jitter,
    });
}

function assertOptionalFunction({
    functionName,
    name,
    value,
}: {
    functionName: string;
    name: string;
    value: unknown;
}): void {
    if (value === undefined) return;
    if (typeof value === "function") return;

    throw typeError({
        functionName,
        name,
        requirement: "a function",
        received: value,
    });
}

function readPreset(
    preset: RetryPresetType | undefined,
    functionName: string,
): RetryPresetType {
    if (preset === undefined) return "default";
    if (preset === "default" || preset === "llm") return preset;

    throw typeError({
        functionName,
        name: "options.preset",
        requirement: '"default" or "llm"',
        received: preset,
    });
}

function attemptFitsBudget<Value>(
    settings: ResolvedRetrySettingsType<Value>,
    startedAt: number,
): boolean {
    if (settings.maximumElapsedTime === undefined) return true;

    const remaining = settings.maximumElapsedTime - (Date.now() - startedAt);
    if (remaining <= 0) return false;
    if (settings.timeout !== undefined && settings.timeout > remaining) {
        return false;
    }

    return true;
}

function settleExhausted<Value>(
    failure: AttemptFailureType | undefined,
): Value {
    if (failure === undefined) throw createTimeoutError();
    if (failure.response !== undefined && failure.error === undefined) {
        return failure.response as Value;
    }

    throw failure.error;
}

type AttemptOutcome<Value> =
    | { kind: "value"; value: Value }
    | { kind: "abort"; reason: unknown }
    | { kind: "failure"; failure: AttemptFailureType; retryable: boolean };

async function runAttempt<Value>({
    settings,
    attempt,
}: {
    settings: ResolvedRetrySettingsType<Value>;
    attempt: number;
}): Promise<AttemptOutcome<Value>> {
    const scope = createAbortScope({
        signals: settings.signal === undefined ? [] : [settings.signal],
        ...(settings.timeout === undefined
            ? {}
            : { timeout: settings.timeout }),
    });

    // `shouldRetry` runs after the scope is cleared. A throw from that hook
    // must not be stored as the attempt failure.
    let result:
        { thrown: false; value: Value } | { thrown: true; error: unknown };
    try {
        result = {
            thrown: false,
            value: await runWithAbort(
                () => settings.run({ attempt, signal: scope.signal }),
                scope.signal,
            ),
        };
    } catch (error) {
        result = { thrown: true, error };
    } finally {
        scope.clear();
    }

    if (settings.signal?.aborted) {
        return { kind: "abort", reason: settings.signal.reason };
    }

    if (result.thrown) {
        const retryable = await failureIsRetryable({
            settings,
            context: { error: result.error, attempt },
        });
        if (settings.signal?.aborted) {
            return { kind: "abort", reason: settings.signal.reason };
        }

        return {
            kind: "failure",
            failure: { error: result.error },
            retryable,
        };
    }

    const value = result.value;
    if (!isResponse(value)) return { kind: "value", value };

    const retryable = await failureIsRetryable({
        settings,
        context: { error: undefined, response: value, attempt },
    });
    if (settings.signal?.aborted) {
        return { kind: "abort", reason: settings.signal.reason };
    }
    if (!retryable) return { kind: "value", value };

    return {
        kind: "failure",
        failure: { response: value },
        retryable: true,
    };
}

/**
 * Milliseconds to wait, or `undefined` when the budget cannot fit a wait.
 *
 * A server delay is a floor. Jitter only adds to it. The cap and the
 * remaining budget are the only ways it gets shorter.
 */
async function delayBeforeNextAttempt<Value>({
    settings,
    attempt,
    failure,
    startedAt,
}: {
    settings: ResolvedRetrySettingsType<Value>;
    attempt: number;
    failure: AttemptFailureType;
    startedAt: number;
}): Promise<number | undefined> {
    const nextAttempt = attempt + 1;
    const serverDelay = await readServerDelay({
        settings,
        attempt,
        failure,
    });
    const uncapped =
        serverDelay === undefined
            ? getBackoffDelay({
                  attempt: nextAttempt,
                  minimumDelay: settings.minimumDelay,
                  maximumDelay: settings.maximumDelay,
                  factor: settings.factor,
                  jitter: settings.jitter,
                  random: settings.random,
              })
            : serverDelay +
              jitterSpread({
                  exponential: getBackoffDelay({
                      attempt: nextAttempt,
                      minimumDelay: settings.minimumDelay,
                      maximumDelay: settings.maximumDelay,
                      factor: settings.factor,
                      jitter: "none",
                  }),
                  jitter: settings.jitter,
                  random: settings.random,
              });
    const capped = Math.min(uncapped, settings.maximumDelay);

    if (settings.maximumElapsedTime === undefined) return capped;

    const remaining = settings.maximumElapsedTime - (Date.now() - startedAt);
    if (remaining <= 0) return undefined;

    return Math.min(capped, remaining);
}

function waitForDelay(
    delay: number,
    signal: AbortSignal | undefined,
): Promise<void> {
    if (signal?.aborted) return Promise.reject(signal.reason);
    if (delay <= 0) return Promise.resolve();

    return new Promise((resolve, reject) => {
        let settled = false;
        const timer = setTimeout(() => {
            if (settled) return;
            settled = true;
            signal?.removeEventListener("abort", onAbort);
            resolve();
        }, delay);
        const onAbort = (): void => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            reject(signal?.reason);
        };

        if (signal !== undefined) {
            signal.addEventListener("abort", onAbort, { once: true });
        }
    });
}

/**
 * Default failures are retryable statuses, network `TypeError`s, and timeouts.
 *
 * A provided `shouldRetry` replaces that decision. It cannot revive a
 * caller abort: that path returns before this function runs.
 */
async function failureIsRetryable<Value>({
    settings,
    context,
}: {
    settings: ResolvedRetrySettingsType<Value>;
    context: RetryFailureContextType;
}): Promise<boolean> {
    if (settings.shouldRetry !== undefined) {
        const decision = await settings.shouldRetry(context);
        if (typeof decision !== "boolean") {
            throw typeError({
                functionName: "retry",
                name: "options.shouldRetry",
                requirement: "a function that returns a boolean",
                received: decision,
            });
        }

        return decision;
    }

    if (context.response !== undefined) {
        return isRetryableStatus(context.response.status, settings.preset);
    }

    return context.error instanceof TypeError || isTimeoutError(context.error);
}

async function readServerDelay<Value>({
    settings,
    attempt,
    failure,
}: {
    settings: ResolvedRetrySettingsType<Value>;
    attempt: number;
    failure: AttemptFailureType;
}): Promise<number | undefined> {
    if (settings.getRetryDelay !== undefined) {
        const context: RetryFailureContextType = {
            error: failure.error,
            attempt,
        };
        if (failure.response !== undefined) context.response = failure.response;

        const hooked = await settings.getRetryDelay(context);
        if (hooked !== undefined) {
            if (
                typeof hooked !== "number" ||
                !Number.isFinite(hooked) ||
                hooked < 0
            ) {
                throw rangeError({
                    functionName: "retry",
                    name: "options.getRetryDelay",
                    requirement:
                        "a function that returns a finite number greater than or equal to 0, or undefined",
                    received: hooked,
                });
            }

            return hooked;
        }
    }

    if (!settings.respectRetryAfter || failure.response === undefined) {
        return undefined;
    }

    return getRetryAfter(failure.response, { now: Date.now() });
}

/**
 * Extra milliseconds added on top of a server-given delay.
 *
 * The spread is never negative, so jitter cannot beat the server delay.
 * It uses the same half-or-full split as {@link getBackoffDelay}.
 */
function jitterSpread({
    exponential,
    jitter,
    random,
}: {
    exponential: number;
    jitter: JitterModeType;
    random: () => number;
}): number {
    if (jitter === "none" || exponential === 0) return 0;

    const unit = random();
    if (typeof unit !== "number" || !Number.isFinite(unit)) {
        throw rangeError({
            functionName: "retry",
            name: "options.random",
            requirement: "a function that returns a finite number",
            received: unit,
        });
    }

    const randomUnit = Math.min(1, Math.max(0, unit));
    if (jitter === "equal") return randomUnit * (exponential / 2);

    return randomUnit * exponential;
}
