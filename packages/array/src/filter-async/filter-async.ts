import type { FilterAsyncParamsType } from "./filter-async.type.js";
import type { AsyncWorkOptionsType } from "../utils/async-pool.util.js";
import { prepareAsyncWork, runInPool } from "../utils/async-pool.util.js";

/**
 * Keeps the items whose predicate returns true, in input order.
 *
 * The returned promise rejects when `array` is not an array, when
 * `predicate` is not a function, when `concurrency` is unusable, or when
 * `signal` is already aborted. `stopOnError` defaults to true.
 *
 * @throws {@link TypeError} When `array` is not an array, `predicate` is not a function, or `stopOnError` is not a boolean.
 * @throws {@link RangeError} When `concurrency` is not a positive integer or `Infinity`.
 * @throws {AggregateError} When `stopOnError` is false and at least one predicate fails.
 */
export async function filterAsync<Item>(
    params: FilterAsyncParamsType<Item>,
): Promise<Item[]> {
    const { items, work } = prepareAsyncWork<Item>({
        array: params?.array,
        workerName: "predicate",
        worker: params?.predicate,
        options: asyncOptions(params),
    });
    if (work.signal?.aborted) {
        throw work.signal.reason;
    }
    const outcomes = await runInPool({ items, work, worker: params.predicate });
    const kept: Item[] = [];
    for (let index = 0; index < items.length; index += 1) {
        const outcome = outcomes[index];
        if (outcome?.status === "fulfilled" && outcome.value === true) {
            kept.push(items[index] as Item);
        }
    }
    return kept;
}

/**
 * @returns Options with the omitted fields left absent.
 */
function asyncOptions(
    params:
        | {
              concurrency?: unknown;
              signal?: AbortSignal;
              stopOnError?: unknown;
          }
        | null
        | undefined,
): AsyncWorkOptionsType {
    const options: AsyncWorkOptionsType = {};
    if (params === null || params === undefined) return options;
    if (params.concurrency !== undefined) {
        options.concurrency = params.concurrency;
    }
    if (params.signal !== undefined) {
        options.signal = params.signal;
    }
    if (params.stopOnError !== undefined) {
        options.stopOnError = params.stopOnError;
    }
    return options;
}
