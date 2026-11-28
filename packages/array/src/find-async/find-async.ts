import type { FindAsyncArgumentsType } from "./find-async.type.js";
import type { AsyncWorkOptionsType } from "../utils/async-pool.util.js";
import { prepareAsyncWork, runInPool } from "../utils/async-pool.util.js";

/**
 * Returns the first item whose predicate is true, in input order.
 *
 * Later predicates may finish first. The result is still the earliest match.
 * Every item is visited. The returned promise rejects when `array` is not an
 * array, when `predicate` is not a function, when `concurrency` is unusable,
 * or when `signal` is already aborted. `stopOnError` defaults to true.
 *
 * @returns The first match, or `undefined` when none match.
 * @throws {@link TypeError} When `array` is not an array, `predicate` is not a function, or `stopOnError` is not a boolean.
 * @throws {@link RangeError} When `concurrency` is not a positive integer or `Infinity`.
 * @throws {AggregateError} When `stopOnError` is false and at least one predicate fails.
 */
export async function findAsync<Item>(
    findAsyncArguments: FindAsyncArgumentsType<Item>,
): Promise<Item | undefined> {
    const { items, work } = prepareAsyncWork<Item>({
        array: findAsyncArguments?.array,
        workerName: "predicate",
        worker: findAsyncArguments?.predicate,
        options: asyncOptions(findAsyncArguments),
    });
    if (work.signal?.aborted) {
        throw work.signal.reason;
    }

    const outcomes = await runInPool({
        items,
        work,
        worker: findAsyncArguments.predicate,
    });
    for (let index = 0; index < items.length; index += 1) {
        const outcome = outcomes[index];
        if (outcome?.status === "fulfilled" && outcome.value === true) {
            return items[index] as Item;
        }
    }

    return undefined;
}

/**
 * @returns Options with the omitted fields left absent.
 */
function asyncOptions(
    findAsyncArguments:
        | {
              concurrency?: unknown;
              signal?: AbortSignal;
              stopOnError?: unknown;
          }
        | null
        | undefined,
): AsyncWorkOptionsType {
    const options: AsyncWorkOptionsType = {};
    if (findAsyncArguments === null || findAsyncArguments === undefined)
        return options;
    if (findAsyncArguments.concurrency !== undefined) {
        options.concurrency = findAsyncArguments.concurrency;
    }

    if (findAsyncArguments.signal !== undefined) {
        options.signal = findAsyncArguments.signal;
    }

    if (findAsyncArguments.stopOnError !== undefined) {
        options.stopOnError = findAsyncArguments.stopOnError;
    }

    return options;
}
