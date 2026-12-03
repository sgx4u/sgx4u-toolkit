import { maximumTimerDelayMilliseconds } from "../constants/retry-defaults.constants.js";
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
    queued: boolean;
    previous: WaitingTaskType | undefined;
    next: WaitingTaskType | undefined;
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
    // A doubly linked list: starting the oldest task and dropping an
    // aborted one are both constant time, however long the queue is.
    let oldestWaiting: WaitingTaskType | undefined;
    let newestWaiting: WaitingTaskType | undefined;
    let waitingCount = 0;
    const startTimes: number[] = [];
    let activeTaskCount = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function schedule<Value>(
        task: (signal: AbortSignal) => Promise<Value> | Value,
        scheduleOptions?: LimiterScheduleOptionsType,
    ): Promise<Value> {
        if (typeof task !== "function") {
            throw typeError({
                functionName: "createLimiter",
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
                functionName: "createLimiter",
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
                functionName: "createLimiter",
                name: "options.signal",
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
                waitingCount === 0 &&
                activeTaskCount < limits.concurrency &&
                rateAllows(Date.now());
            if (
                !canStartNow &&
                limits.maximumQueueLength !== undefined &&
                waitingCount >= limits.maximumQueueLength
            ) {
                reject(
                    new RangeError(
                        `\`maximumQueueLength\` is ${limits.maximumQueueLength} and ${waitingCount} tasks are already waiting.`,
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
                queued: false,
                previous: undefined,
                next: undefined,
            };

            if (callerSignal !== undefined) {
                const onAbort = (): void => {
                    if (!entry.queued) return;

                    unlinkWaiting(entry);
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

            linkWaiting(entry);
            pump();
        });
    }

    /**
     * Starts every task the limits allow, then arms the wake-up timer.
     *
     * One clock reading decides each start, is recorded as that start, and
     * is handed to `armTimer`. Reading the clock again between the rate
     * check and the timer could land after the window closed, which made
     * the wait negative and left the queue with no timer.
     */
    function pump(): void {
        clearTimer();

        let now = Date.now();
        while (
            oldestWaiting !== undefined &&
            activeTaskCount < limits.concurrency &&
            rateAllows(now)
        ) {
            const entry = oldestWaiting;
            unlinkWaiting(entry);

            entry.removeAbortListener();
            if (entry.callerSignal?.aborted) {
                entry.reject(entry.callerSignal.reason);
                continue;
            }

            startTimes.push(now);
            activeTaskCount += 1;
            void runWaitingTask(entry);
            now = Date.now();
        }

        armTimer(now);
    }

    function clearTimer(): void {
        if (timer === undefined) return;
        clearTimeout(timer);
        timer = undefined;
    }

    function rateAllows(now: number): boolean {
        if (limits.maximumCallsPerInterval === undefined) return true;

        pruneStartTimes(now);
        return startTimes.length < limits.maximumCallsPerInterval;
    }

    async function runWaitingTask(entry: WaitingTaskType): Promise<void> {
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
    }

    function armTimer(now: number): void {
        clearTimer();
        if (waitingCount === 0) return;
        if (limits.interval === undefined) return;
        if (activeTaskCount >= limits.concurrency && rateAllows(now)) return;

        const oldestStart = startTimes[0];
        if (oldestStart === undefined) return;

        // With the same `now` that failed the rate check, the oldest start
        // is still inside the window and the wait is positive. Clamping to
        // 0 keeps the queue awake even if that ever stops being true.
        const wait = Math.max(0, oldestStart + limits.interval - now);
        timer = setTimeout(() => {
            timer = undefined;
            pump();
        }, wait);
    }

    function pruneStartTimes(now: number): void {
        if (limits.interval === undefined) return;

        const threshold = now - limits.interval;
        while (startTimes.length > 0 && (startTimes[0] ?? 0) <= threshold) {
            startTimes.shift();
        }
    }

    function linkWaiting(entry: WaitingTaskType): void {
        entry.queued = true;
        entry.previous = newestWaiting;
        if (newestWaiting === undefined) {
            oldestWaiting = entry;
        } else {
            newestWaiting.next = entry;
        }
        newestWaiting = entry;
        waitingCount += 1;
    }

    function unlinkWaiting(entry: WaitingTaskType): void {
        entry.queued = false;
        if (entry.previous === undefined) {
            oldestWaiting = entry.next;
        } else {
            entry.previous.next = entry.next;
        }
        if (entry.next === undefined) {
            newestWaiting = entry.previous;
        } else {
            entry.next.previous = entry.previous;
        }
        entry.previous = undefined;
        entry.next = undefined;
        waitingCount -= 1;
    }

    return {
        schedule,
        get pendingCount() {
            return waitingCount;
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
            functionName: "createLimiter",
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
                  functionName: "createLimiter",
                  name: "options.maximumCallsPerInterval",
                  value: options.maximumCallsPerInterval,
              });
    const interval =
        options.interval === undefined
            ? undefined
            : assertPositiveNumber({
                  functionName: "createLimiter",
                  name: "options.interval",
                  value: options.interval,
                  maximum: maximumTimerDelayMilliseconds,
              });
    if (maximumCallsPerInterval !== undefined && interval === undefined) {
        throw rangeError({
            functionName: "createLimiter",
            name: "options.interval",
            requirement:
                "a finite number greater than 0 when `options.maximumCallsPerInterval` is set",
            received: undefined,
        });
    }

    const maximumQueueLength =
        options.maximumQueueLength === undefined
            ? undefined
            : assertNonNegativeInteger({
                  functionName: "createLimiter",
                  name: "options.maximumQueueLength",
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
        functionName: "createLimiter",
        name: "options.concurrency",
        value,
    });
}
