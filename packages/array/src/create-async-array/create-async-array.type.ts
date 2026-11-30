import type { everyAsync } from "../every-async/every-async.js";
import type { filterAsync } from "../filter-async/filter-async.js";
import type { findAsync } from "../find-async/find-async.js";
import type { flatMapAsync } from "../flat-map-async/flat-map-async.js";
import type { forEachAsync } from "../for-each-async/for-each-async.js";
import type { mapAsync } from "../map-async/map-async.js";
import type { mapAsyncSettled } from "../map-async-settled/map-async-settled.js";
import type { reduceAsync } from "../reduce-async/reduce-async.js";
import type { someAsync } from "../some-async/some-async.js";

/** The async helpers with `concurrency` from `createAsyncArray` bound in. */
export type AsyncArrayToolkitType = {
    /** `everyAsync` with the instance `concurrency` applied. */
    readonly everyAsync: typeof everyAsync;
    /** `filterAsync` with the instance `concurrency` applied. */
    readonly filterAsync: typeof filterAsync;
    /** `findAsync` with the instance `concurrency` applied. */
    readonly findAsync: typeof findAsync;
    /** `flatMapAsync` with the instance `concurrency` applied. */
    readonly flatMapAsync: typeof flatMapAsync;
    /** `forEachAsync` with the instance `concurrency` applied. */
    readonly forEachAsync: typeof forEachAsync;
    /** `mapAsync` with the instance `concurrency` applied. */
    readonly mapAsync: typeof mapAsync;
    /** `mapAsyncSettled` with the instance `concurrency` applied. */
    readonly mapAsyncSettled: typeof mapAsyncSettled;
    /** `reduceAsync`. It does not read `concurrency`. */
    readonly reduceAsync: typeof reduceAsync;
    /** `someAsync` with the instance `concurrency` applied. */
    readonly someAsync: typeof someAsync;
};
