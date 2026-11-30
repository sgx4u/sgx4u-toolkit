import {
    assertNonNegativeInteger,
    assertPositiveInteger,
    assertPositiveNumber,
} from "../utils/assert-number.util.js";
import { createAbortScope } from "../utils/abort-scope.util.js";
import { rangeError, typeError } from "../utils/errors.util.js";
import type {
    CreateLimiterOptionsType,
    LimiterScheduleOptionsType,
    LimiterType,
} from "./create-limiter.type.js";

type WaitingTaskType = {
    task: (signal: AbortSignal) => Promise<unknown> | unknown;
    callerSignal: AbortSignal | undefined;
    resolve: (value: unknown) => void;
    reject: (reason: unknown) => void;
    removeAbortListener: () => void;
};

/**
 * Returns a limiter that caps concurrency and how often work starts.
 *
 * At most `concurrency` tasks run at once, and at most
 * `maximumCallsPerInterval` tasks start in any rolling `interval`. The
 * queue is first in, first out. It is not a token bucket and it has no
 * priority. Each limiter keeps its own queue. The timer that wakes a
 * waiting queue is created only while something is waiting, and it is
 * cleared when the queue is empty.
 *
 * @throws {@link TypeError} When `options` is not an object, or an option has the wrong type.
 * @throws {@link RangeError} When a number option is out of range, or `interval` is missing while `maximumCallsPerInterval` is set.
 * @example
 * const limiter = createLimiter({ concurrency: 1 });
 * await limiter.schedule(async () => "done"); // "done"
 */
export function createLimiter(
    options: CreateLimiterOptionsType = {},
): LimiterType {
    const limits = resolveLimiterOptions(options);
    const queue: WaitingTaskType[] = [];
    const startTimes: number[] = [];
    let activeTaskCount = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const clearTimer = (): void => {
        if (timer === undefined) return;
        clearTimeout(timer);
        timer = undefined;
    };

    const pruneStartTimes = (now: number): void => {
        if (limits.interval === undefined) return;

        const threshold = now - limits.interval;
        while (startTimes.length > 0 && (startTimes[0] ?? 0) <= threshold) {
            startTimes.shift();
        }
    };

    const rateAllows = (now: number): boolean => {
        if (limits.maximumCallsPerInterval === undefined) return true;

        pruneStartTimes(now);
        return startTimes.length < limits.maximumCallsPerInterval;
    };

    const armTimer = (now: number): void => {
        clearTimer();
        if (queue.length === 0) return;
        if (limits.interval === undefined || startTimes.length === 0) return;
        if (activeTaskCount >= limits.concurrency && rateAllows(now)) return;

        const oldestStart = startTimes[0];
        if (oldestStart === undefined) return;

        const wait = oldestStart + limits.interval - now;
        if (wait <= 0) return;

        timer = setTimeout(() => {
            timer = undefined;
            pump();
        }, wait);
    };

    const pump = (): void => {
        clearTimer();

        while (
            queue.length > 0 &&
            activeTaskCount < limits.concurrency &&
            rateAllows(Date.now())
        ) {
            const entry = queue.shift();
            if (entry === undefined) break;

            entry.removeAbortListener();
            if (entry.callerSignal?.aborted) {
                entry.reject(entry.callerSignal.reason);
                continue;
            }

            startTimes.push(Date.now());
            activeTaskCount += 1;
            void runWaitingTask(entry);
        }

        if (queue.length === 0) {
            clearTimer();
            return;
        }

        armTimer(Date.now());
    };

    const runWaitingTask = async (entry: WaitingTaskType): Promise<void> => {
        const scope = createAbortScope({
            signals:
                entry.callerSignal === undefined ? [] : [entry.callerSignal],
        });

        try {
            // Call the task now so it can subscribe to the signal before
            // the caller continues. The task's own promise decides the
            // result; an abort only aborts the signal.
            const value = await Promise.resolve(entry.task(scope.signal));
            entry.resolve(value);
        } catch (error) {
            entry.reject(error);
        } finally {
            scope.clear();
            activeTaskCount -= 1;
            pump();
        }
    };

    const schedule = <Value>(
        task: (signal: AbortSignal) => Promise<Value> | Value,
        scheduleOptions?: LimiterScheduleOptionsType,
    ): Promise<Value> => {
        if (typeof task !== "function") {
            throw typeError({
                name: "task",
                requirement: "a function",
                received: task,
            });
        }

        if (
            scheduleOptions !== undefined &&
            (scheduleOptions === null ||
                typeof scheduleOptions !== "object" ||
                Array.isArray(scheduleOptions))
        ) {
            throw typeError({
                name: "options",
                requirement: "an object",
                received: scheduleOptions,
            });
        }

        const callerSignal = scheduleOptions?.signal;
        if (
            callerSignal !== undefined &&
            !(callerSignal instanceof AbortSignal)
        ) {
            throw typeError({
                name: "signal",
                requirement: "an AbortSignal",
                received: callerSignal,
            });
        }

        return new Promise<Value>((resolve, reject) => {
            if (callerSignal?.aborted) {
                reject(callerSignal.reason);
                return;
            }

            const canStartNow =
                queue.length === 0 &&
                activeTaskCount < limits.concurrency &&
                rateAllows(Date.now());
            if (
                !canStartNow &&
                limits.maximumQueueLength !== undefined &&
                queue.length >= limits.maximumQueueLength
            ) {
                reject(
                    new RangeError(
                        `\`maximumQueueLength\` is ${limits.maximumQueueLength} and ${queue.length} tasks are already waiting.`,
                    ),
                );
                return;
            }

            let removeAbortListener = (): void => undefined;
            const entry: WaitingTaskType = {
                task,
                callerSignal,
                resolve: (value) => {
                    resolve(value as Value);
                },
                reject,
                removeAbortListener: () => {
                    removeAbortListener();
                },
            };

            if (callerSignal !== undefined) {
                const onAbort = (): void => {
                    const index = queue.indexOf(entry);
                    if (index === -1) return;

                    queue.splice(index, 1);
                    entry.removeAbortListener();
                    reject(callerSignal.reason);
                    // The wake-up timer belongs to the queue. Dropping the
                    // last waiting task has to clear it, and dropping one
                    // of several has to let the next task start.
                    pump();
                };
                callerSignal.addEventListener("abort", onAbort, {
                    once: true,
                });
                removeAbortListener = () => {
                    callerSignal.removeEventListener("abort", onAbort);
                };
            }

            queue.push(entry);
            pump();
        });
    };

    return {
        schedule,
        get pendingCount() {
            return queue.length;
        },
        get activeCount() {
            return activeTaskCount;
        },
    };
}

type ResolvedLimiterOptionsType = {
    concurrency: number;
    maximumCallsPerInterval: number | undefined;
    interval: number | undefined;
    maximumQueueLength: number | undefined;
};

function resolveLimiterOptions(
    options: CreateLimiterOptionsType,
): ResolvedLimiterOptionsType {
    if (
        options === null ||
        typeof options !== "object" ||
        Array.isArray(options)
    ) {
        throw typeError({
            name: "options",
            requirement: "an object",
            received: options,
        });
    }

    const concurrency = readConcurrency(options.concurrency);
    const maximumCallsPerInterval =
        options.maximumCallsPerInterval === undefined
            ? undefined
            : assertPositiveInteger({
                  name: "maximumCallsPerInterval",
                  value: options.maximumCallsPerInterval,
              });
    const interval =
        options.interval === undefined
            ? undefined
            : assertPositiveNumber({
                  name: "interval",
                  value: options.interval,
              });
    if (maximumCallsPerInterval !== undefined && interval === undefined) {
        throw rangeError({
            name: "interval",
            requirement:
                "a finite number greater than 0 when maximumCallsPerInterval is set",
            received: undefined,
        });
    }

    const maximumQueueLength =
        options.maximumQueueLength === undefined
            ? undefined
            : assertNonNegativeInteger({
                  name: "maximumQueueLength",
                  value: options.maximumQueueLength,
              });

    return {
        concurrency,
        maximumCallsPerInterval,
        interval,
        maximumQueueLength,
    };
}

function readConcurrency(value: number | undefined): number {
    if (value === undefined || value === Number.POSITIVE_INFINITY) {
        return Number.POSITIVE_INFINITY;
    }

    return assertPositiveInteger({
        name: "concurrency",
        value,
    });
}
