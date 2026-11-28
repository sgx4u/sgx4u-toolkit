import type { MapAsyncSettledParamsType } from "./map-async-settled.type.js";
import type { AsyncWorkOptionsType } from "../utils/async-pool.util.js";
import { prepareAsyncWork, runInPool } from "../utils/async-pool.util.js";

/**
 * Maps every item and returns a settled outcome for each one.
 *
 * A mapper failure becomes `{ status: "rejected", reason }`. It does not
 * reject the returned promise. The promise still rejects when `array` is
 * not an array, when `mapper` is not a function, when `concurrency` is
 * unusable, or when `signal` is aborted. Outcomes stay in input order.
 *
 * @throws {@link TypeError} When `array` is not an array, `mapper` is not a function, or `stopOnError` is not a boolean.
 * @throws {@link RangeError} When `concurrency` is not a positive integer or `Infinity`.
 * @example
 * await mapAsyncSettled({
 *   array: [1, 2],
 *   mapper: async (item) => {
 *     if (item === 2) {
 *       throw new Error("nope");
 *     }
 *     return item;
 *   },
 * })
 */
export async function mapAsyncSettled<Item, Result>(
    params: MapAsyncSettledParamsType<Item, Result>,
): Promise<PromiseSettledResult<Result>[]> {
    const { items, work } = prepareAsyncWork<Item>({
        array: params?.array,
        workerName: "mapper",
        worker: params?.mapper,
        options: asyncOptions(params),
    });
    if (work.signal?.aborted) {
        throw work.signal.reason;
    }
    return runInPool({ items, work, worker: params.mapper, settle: true });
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
