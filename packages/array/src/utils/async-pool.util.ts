import { assertFunction } from "./iteratee.util.js";
import { assertConcurrency } from "./number.util.js";
import { typeError } from "./errors.util.js";

/** Options shared by the concurrent async helpers. */
export type AsyncWorkOptionsType = {
    concurrency?: unknown;
    signal?: AbortSignal;
    stopOnError?: unknown;
};

/** Validated options for one async run. */
export type ResolvedAsyncWorkType = {
    concurrency: number;
    signal: AbortSignal | undefined;
    stopOnError: boolean;
};

/**
 * Checks the array, the worker function, and the concurrency options.
 *
 * An already-aborted signal is reported through the returned options. The
 * caller rejects with `signal.reason`.
 *
 * @throws {@link TypeError} When `array` is not an array, or the worker is not a function.
 * @throws {@link RangeError} When `concurrency` is not a positive integer or `Infinity`.
 */
export function prepareAsyncWork<Item>({
    array,
    workerName,
    worker,
    options,
}: {
    array: unknown;
    workerName: string;
    worker: unknown;
    options: AsyncWorkOptionsType;
}): { items: readonly Item[]; work: ResolvedAsyncWorkType } {
    if (!Array.isArray(array)) {
        throw typeError({
            name: "array",
            requirement: "an array",
            received: array,
        });
    }

    assertFunction({ name: workerName, value: worker });
    const concurrency =
        assertConcurrency({
            name: "concurrency",
            value: options.concurrency,
        }) ?? Number.POSITIVE_INFINITY;
    if (
        options.stopOnError !== undefined &&
        typeof options.stopOnError !== "boolean"
    ) {
        throw typeError({
            name: "stopOnError",
            requirement: "a boolean",
            received: options.stopOnError,
        });
    }

    return {
        items: array as readonly Item[],
        work: {
            concurrency,
            signal: options.signal,
            stopOnError: options.stopOnError ?? true,
        },
    };
}

/** Outcome of one item, in input order. */
export type WorkerOutcomeType<Result> =
    | { status: "fulfilled"; value: Result }
    | { status: "rejected"; reason: unknown };

/**
 * Runs `worker` for every item, preserving input order.
 *
 * At most `concurrency` calls are in flight. `Infinity` starts every item.
 * The first rejection rejects the returned promise when `stopOnError` is
 * true. Otherwise rejections are collected and the promise rejects with
 * `AggregateError` after every item settles. An aborted signal rejects with
 * the abort reason and stops starting work. Work that already started is
 * not cancelled.
 *
 * @param work - Validated concurrency options.
 */
export async function runInPool<Item, Result>({
    items,
    work,
    worker,
    settle = false,
}: {
    items: readonly Item[];
    work: ResolvedAsyncWorkType;
    worker: (
        item: Item,
        index: number,
        array: readonly Item[],
    ) => Result | Promise<Result>;
    settle?: boolean | undefined;
}): Promise<WorkerOutcomeType<Result>[]> {
    if (work.signal?.aborted) {
        throw work.signal.reason;
    }

    const outcomes: WorkerOutcomeType<Result>[] = new Array(items.length);
    if (items.length === 0) return outcomes;

    let nextIndex = 0;
    let inFlight = 0;
    let settledCount = 0;
    let stopped = false;

    return new Promise<WorkerOutcomeType<Result>[]>((resolve, reject) => {
        const onAbort = (): void => {
            if (stopped) return;

            stopped = true;
            reject(work.signal?.reason);
        };
        work.signal?.addEventListener("abort", onAbort, { once: true });

        const finish = (): void => {
            if (stopped) return;

            stopped = true;
            work.signal?.removeEventListener("abort", onAbort);
            if (settle) {
                resolve(outcomes);
                return;
            }

            if (!work.stopOnError) {
                const reasons: unknown[] = [];
                for (const outcome of outcomes) {
                    if (outcome?.status === "rejected") {
                        reasons.push(outcome.reason);
                    }
                }

                if (reasons.length > 0) {
                    reject(
                        new AggregateError(
                            reasons,
                            `${reasons.length} async ${reasons.length === 1 ? "operation" : "operations"} failed.`,
                        ),
                    );

                    return;
                }
            }

            resolve(outcomes);
        };

        const launch = (): void => {
            if (stopped || work.signal?.aborted) {
                if (work.signal?.aborted) {
                    onAbort();
                }

                return;
            }

            while (inFlight < work.concurrency && nextIndex < items.length) {
                const index = nextIndex;
                nextIndex += 1;
                inFlight += 1;
                Promise.resolve()
                    .then(() => worker(items[index] as Item, index, items))
                    .then(
                        (value) => {
                            outcomes[index] = { status: "fulfilled", value };
                        },
                        (reason: unknown) => {
                            outcomes[index] = { status: "rejected", reason };
                            if (work.stopOnError && !settle && !stopped) {
                                stopped = true;
                                work.signal?.removeEventListener(
                                    "abort",
                                    onAbort,
                                );
                                reject(reason);
                            }
                        },
                    )
                    .finally(() => {
                        inFlight -= 1;
                        settledCount += 1;
                        if (stopped) return;
                        if (settledCount === items.length) {
                            finish();
                            return;
                        }

                        launch();
                    });
            }
        };

        launch();
    });
}

/**
 * Values from outcomes, in order.
 *
 * Call this only after a run that rejected failures itself.
 *
 * @returns The fulfilled values.
 */
export function fulfilledValues<Result>(
    outcomes: readonly WorkerOutcomeType<Result>[],
): Result[] {
    const values: Result[] = [];
    for (const outcome of outcomes) {
        if (outcome?.status === "fulfilled") {
            values.push(outcome.value);
        }
    }

    return values;
}
