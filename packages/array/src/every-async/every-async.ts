import type { EveryAsyncArgumentsType } from "./every-async.type.js";
import type { AsyncWorkOptionsType } from "../utils/async-pool.util.js";
import { prepareAsyncWork, runInPool } from "../utils/async-pool.util.js";

/**
 * Returns true when every predicate returns true.
 *
 * An empty array resolves to `true`. The returned promise rejects when
 * `array` is not an array, when `predicate` is not a function, when
 * `concurrency` is unusable, or when `signal` is already aborted.
 * `stopOnError` defaults to true.
 *
 * @throws {@link TypeError} When `array` is not an array, `predicate` is not a function, or `stopOnError` is not a boolean.
 * @throws {@link RangeError} When `concurrency` is not a positive integer or `Infinity`.
 * @throws {AggregateError} When `stopOnError` is false and at least one predicate fails.
 */
export async function everyAsync<Item>(
    everyAsyncArguments: EveryAsyncArgumentsType<Item>,
): Promise<boolean> {
    const { items, work } = prepareAsyncWork<Item>({
        array: everyAsyncArguments?.array,
        workerName: "predicate",
        worker: everyAsyncArguments?.predicate,
        options: asyncOptions(everyAsyncArguments),
    });
    if (work.signal?.aborted) {
        throw work.signal.reason;
    }

    const outcomes = await runInPool({
        items,
        work,
        worker: everyAsyncArguments.predicate,
    });
    for (const outcome of outcomes) {
        if (outcome?.status !== "fulfilled" || outcome.value !== true) {
            return false;
        }
    }

    return true;
}

/**
 * @returns Options with the omitted fields left absent.
 */
function asyncOptions(
    everyAsyncArguments:
        | {
              concurrency?: unknown;
              signal?: AbortSignal;
              stopOnError?: unknown;
          }
        | null
        | undefined,
): AsyncWorkOptionsType {
    const options: AsyncWorkOptionsType = {};
    if (everyAsyncArguments === null || everyAsyncArguments === undefined)
        return options;
    if (everyAsyncArguments.concurrency !== undefined) {
        options.concurrency = everyAsyncArguments.concurrency;
    }

    if (everyAsyncArguments.signal !== undefined) {
        options.signal = everyAsyncArguments.signal;
    }

    if (everyAsyncArguments.stopOnError !== undefined) {
        options.stopOnError = everyAsyncArguments.stopOnError;
    }

    return options;
}
