import type { SomeAsyncArgumentsType } from "./some-async.type.js";
import type { AsyncWorkOptionsType } from "../utils/async-pool.util.js";
import { prepareAsyncWork, runInPool } from "../utils/async-pool.util.js";

/**
 * Returns true when any predicate returns true.
 *
 * An empty array resolves to `false`. The returned promise rejects when
 * `array` is not an array, when `predicate` is not a function, when
 * `concurrency` is unusable, or when `signal` is already aborted.
 * `stopOnError` defaults to true.
 *
 * @throws {@link TypeError} When `array` is not an array, `predicate` is not a function, or `stopOnError` is not a boolean.
 * @throws {@link RangeError} When `concurrency` is not a positive integer or `Infinity`.
 * @throws {AggregateError} When `stopOnError` is false and at least one predicate fails.
 */
export async function someAsync<Item>(
    someAsyncArguments: SomeAsyncArgumentsType<Item>,
): Promise<boolean> {
    const { items, work } = prepareAsyncWork<Item>({
        array: someAsyncArguments?.array,
        workerName: "predicate",
        worker: someAsyncArguments?.predicate,
        options: asyncOptions(someAsyncArguments),
    });
    if (work.signal?.aborted) {
        throw work.signal.reason;
    }

    const outcomes = await runInPool({
        items,
        work,
        worker: someAsyncArguments.predicate,
    });
    for (const outcome of outcomes) {
        if (outcome?.status === "fulfilled" && outcome.value === true) {
            return true;
        }
    }

    return false;
}

/**
 * @returns Options with the omitted fields left absent.
 */
function asyncOptions(
    someAsyncArguments:
        | {
              concurrency?: unknown;
              signal?: AbortSignal;
              stopOnError?: unknown;
          }
        | null
        | undefined,
): AsyncWorkOptionsType {
    const options: AsyncWorkOptionsType = {};
    if (someAsyncArguments === null || someAsyncArguments === undefined)
        return options;
    if (someAsyncArguments.concurrency !== undefined) {
        options.concurrency = someAsyncArguments.concurrency;
    }

    if (someAsyncArguments.signal !== undefined) {
        options.signal = someAsyncArguments.signal;
    }

    if (someAsyncArguments.stopOnError !== undefined) {
        options.stopOnError = someAsyncArguments.stopOnError;
    }

    return options;
}
