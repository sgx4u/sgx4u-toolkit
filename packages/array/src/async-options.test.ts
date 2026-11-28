import { describe, expect, it } from "vitest";
import { everyAsync } from "./every-async/every-async.js";
import { filterAsync } from "./filter-async/filter-async.js";
import { findAsync } from "./find-async/find-async.js";
import { flatMapAsync } from "./flat-map-async/flat-map-async.js";
import { forEachAsync } from "./for-each-async/for-each-async.js";
import { mapAsync } from "./map-async/map-async.js";
import { mapAsyncSettled } from "./map-async-settled/map-async-settled.js";
import { someAsync } from "./some-async/some-async.js";

type AsyncOptionsType = {
    concurrency?: unknown;
    signal?: AbortSignal;
    stopOnError?: unknown;
};

type AsyncFunctionCaseType = {
    name: string;
    workerName: string;
    run: (input: {
        array: unknown;
        worker: unknown;
        options?: AsyncOptionsType;
    }) => Promise<unknown>;
};

/**
 * Every concurrent async helper reads the same `concurrency`, `signal` and
 * `stopOnError` options through one shared pool, so each one must reject bad
 * input the same way.
 */
const asyncFunctionCases: AsyncFunctionCaseType[] = [
    {
        name: "mapAsync",
        workerName: "mapper",
        run: ({ array, worker, options }) =>
            mapAsync({ array, mapper: worker, ...options } as never),
    },
    {
        name: "mapAsyncSettled",
        workerName: "mapper",
        run: ({ array, worker, options }) =>
            mapAsyncSettled({ array, mapper: worker, ...options } as never),
    },
    {
        name: "flatMapAsync",
        workerName: "mapper",
        run: ({ array, worker, options }) =>
            flatMapAsync({ array, mapper: worker, ...options } as never),
    },
    {
        name: "forEachAsync",
        workerName: "visitor",
        run: ({ array, worker, options }) =>
            forEachAsync({ array, visitor: worker, ...options } as never),
    },
    {
        name: "filterAsync",
        workerName: "predicate",
        run: ({ array, worker, options }) =>
            filterAsync({ array, predicate: worker, ...options } as never),
    },
    {
        name: "everyAsync",
        workerName: "predicate",
        run: ({ array, worker, options }) =>
            everyAsync({ array, predicate: worker, ...options } as never),
    },
    {
        name: "someAsync",
        workerName: "predicate",
        run: ({ array, worker, options }) =>
            someAsync({ array, predicate: worker, ...options } as never),
    },
    {
        name: "findAsync",
        workerName: "predicate",
        run: ({ array, worker, options }) =>
            findAsync({ array, predicate: worker, ...options } as never),
    },
];

const alwaysTrue = async (): Promise<boolean> => true;

describe.each(asyncFunctionCases)("$name shared async options", (testCase) => {
    it("rejects with a TypeError when array is not an array", async () => {
        await expect(
            testCase.run({ array: "abc", worker: alwaysTrue }),
        ).rejects.toBeInstanceOf(TypeError);
        await expect(
            testCase.run({ array: undefined, worker: alwaysTrue }),
        ).rejects.toBeInstanceOf(TypeError);
    });

    it("rejects with a TypeError when the worker is not a function", async () => {
        await expect(
            testCase.run({ array: [1], worker: "not a function" }),
        ).rejects.toThrow(testCase.workerName);
    });

    it.each([
        { scenario: "zero", concurrency: 0 },
        { scenario: "negative", concurrency: -1 },
        { scenario: "fractional", concurrency: 1.5 },
        { scenario: "NaN", concurrency: Number.NaN },
        { scenario: "a string", concurrency: "2" },
    ])(
        "rejects with a RangeError or TypeError when concurrency is $scenario",
        async ({ concurrency }) => {
            await expect(
                testCase.run({
                    array: [1],
                    worker: alwaysTrue,
                    options: { concurrency },
                }),
            ).rejects.toBeInstanceOf(Error);
        },
    );

    it("rejects with a TypeError when stopOnError is not a boolean", async () => {
        await expect(
            testCase.run({
                array: [1],
                worker: alwaysTrue,
                options: { stopOnError: "yes" },
            }),
        ).rejects.toBeInstanceOf(TypeError);
    });

    it("rejects with the abort reason when the signal is already aborted", async () => {
        const controller = new AbortController();
        const reason = new Error("stopped before start");
        controller.abort(reason);

        await expect(
            testCase.run({
                array: [1],
                worker: alwaysTrue,
                options: { signal: controller.signal },
            }),
        ).rejects.toBe(reason);
    });

    it("never runs more workers at once than concurrency allows", async () => {
        let running = 0;
        let highestRunning = 0;
        const worker = async (): Promise<boolean> => {
            running += 1;
            highestRunning = Math.max(highestRunning, running);
            await new Promise((resolve) => setTimeout(resolve, 1));
            running -= 1;

            return true;
        };

        await testCase.run({
            array: [1, 2, 3, 4, 5, 6],
            worker,
            options: { concurrency: 2 },
        });

        expect(highestRunning).toBeLessThanOrEqual(2);
    });

    it("accepts an infinite concurrency and an empty array", async () => {
        await expect(
            testCase.run({
                array: [],
                worker: alwaysTrue,
                options: { concurrency: Number.POSITIVE_INFINITY },
            }),
        ).resolves.not.toThrow();
    });

    it("does not change the input array", async () => {
        const array = Object.freeze([1, 2, 3]);

        await testCase.run({ array, worker: alwaysTrue });

        expect(array).toEqual([1, 2, 3]);
    });
});

describe("async helpers that stop or collect failures", () => {
    const failingFunctions = asyncFunctionCases.filter(
        (testCase) => testCase.name !== "mapAsyncSettled",
    );

    it.each(failingFunctions.map((testCase) => [testCase.name, testCase]))(
        "%s rejects with the first failure by default",
        async (_name, testCase) => {
            const failure = new Error("first failure");

            await expect(
                (testCase as AsyncFunctionCaseType).run({
                    array: [1, 2],
                    worker: async () => {
                        throw failure;
                    },
                }),
            ).rejects.toBe(failure);
        },
    );

    it.each(failingFunctions.map((testCase) => [testCase.name, testCase]))(
        "%s collects every failure into an AggregateError when stopOnError is false",
        async (_name, testCase) => {
            const failure = new Error("always fails");
            const rejection: unknown = await (testCase as AsyncFunctionCaseType)
                .run({
                    array: [1, 2],
                    worker: async () => {
                        throw failure;
                    },
                    options: { stopOnError: false },
                })
                .catch((error: unknown) => error);

            expect(rejection).toBeInstanceOf(AggregateError);
            expect((rejection as AggregateError).errors).toEqual([
                failure,
                failure,
            ]);
        },
    );

    it("mapAsyncSettled reports each failure instead of rejecting", async () => {
        const failure = new Error("bad item");

        await expect(
            mapAsyncSettled({
                array: [1, 2],
                mapper: async (item: number) => {
                    if (item === 2) throw failure;

                    return item * 10;
                },
            }),
        ).resolves.toEqual([
            { status: "fulfilled", value: 10 },
            { status: "rejected", reason: failure },
        ]);
    });
});
