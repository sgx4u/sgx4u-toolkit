import fc from "fast-check";
import { describe, expect, it, vi } from "vitest";
import { createLimiter } from "../index.js";

describe("createLimiter", () => {
    it("runs tasks that can start immediately", async () => {
        const limiter = createLimiter();
        await expect(limiter.schedule(async () => "done")).resolves.toBe(
            "done",
        );
        expect(limiter.activeCount).toBe(0);
        expect(limiter.pendingCount).toBe(0);
    });

    it("runs at most concurrency tasks at once, first in first out", async () => {
        vi.useFakeTimers();
        try {
            const limiter = createLimiter({ concurrency: 1 });
            const order: string[] = [];
            let releaseFirst: (() => void) | undefined;
            const first = limiter.schedule(
                () =>
                    new Promise<string>((resolve) => {
                        releaseFirst = () => {
                            order.push("first");
                            resolve("first");
                        };
                    }),
            );
            const second = limiter.schedule(async () => {
                order.push("second");
                return "second";
            });

            expect(limiter.activeCount).toBe(1);
            expect(limiter.pendingCount).toBe(1);

            releaseFirst?.();
            await vi.advanceTimersByTimeAsync(0);
            await expect(first).resolves.toBe("first");
            await expect(second).resolves.toBe("second");
            expect(order).toEqual(["first", "second"]);
            expect(limiter.activeCount).toBe(0);
            expect(limiter.pendingCount).toBe(0);
            expect(vi.getTimerCount()).toBe(0);
        } finally {
            vi.useRealTimers();
        }
    });

    it("starts at most maximumCallsPerInterval tasks in a rolling window", async () => {
        vi.useFakeTimers();
        try {
            const limiter = createLimiter({
                maximumCallsPerInterval: 2,
                interval: 1_000,
            });
            const starts: number[] = [];
            const tasks = [1, 2, 3].map((label) =>
                limiter.schedule(async () => {
                    starts.push(label);
                    return label;
                }),
            );

            await vi.advanceTimersByTimeAsync(0);
            expect(starts).toEqual([1, 2]);
            expect(limiter.pendingCount).toBe(1);
            expect(vi.getTimerCount()).toBe(1);

            await vi.advanceTimersByTimeAsync(999);
            expect(starts).toEqual([1, 2]);
            await vi.advanceTimersByTimeAsync(1);
            await Promise.all(tasks);
            expect(starts).toEqual([1, 2, 3]);
            expect(vi.getTimerCount()).toBe(0);
        } finally {
            vi.useRealTimers();
        }
    });

    it("removes an aborted queued task and rejects with the reason", async () => {
        vi.useFakeTimers();
        try {
            const limiter = createLimiter({ concurrency: 1 });
            let releaseFirst: (() => void) | undefined;
            const first = limiter.schedule(
                () =>
                    new Promise<string>((resolve) => {
                        releaseFirst = () => resolve("first");
                    }),
            );
            const controller = new AbortController();
            let secondStarted = false;
            const second = limiter.schedule(
                async () => {
                    secondStarted = true;
                    return "second";
                },
                { signal: controller.signal },
            );
            expect(limiter.pendingCount).toBe(1);
            controller.abort("dropped");
            await expect(second).rejects.toBe("dropped");
            expect(limiter.pendingCount).toBe(0);
            expect(secondStarted).toBe(false);

            releaseFirst?.();
            await expect(first).resolves.toBe("first");
        } finally {
            vi.useRealTimers();
        }
    });

    it("rejects a queued task when the queue is full", async () => {
        const limiter = createLimiter({
            concurrency: 1,
            maximumQueueLength: 0,
        });
        let releaseFirst: (() => void) | undefined;
        const first = limiter.schedule(
            () =>
                new Promise<string>((resolve) => {
                    releaseFirst = () => resolve("first");
                }),
        );
        await expect(limiter.schedule(async () => "second")).rejects.toThrow(
            RangeError,
        );
        await expect(limiter.schedule(async () => "second")).rejects.toThrow(
            /maximumQueueLength/,
        );
        releaseFirst?.();
        await expect(first).resolves.toBe("first");
    });

    it("wakes the queue when the window expires between two clock reads", async () => {
        vi.useFakeTimers({ now: 0 });
        const clock = vi.spyOn(Date, "now");
        try {
            const limiter = createLimiter({
                maximumCallsPerInterval: 1,
                interval: 100,
            });
            await expect(limiter.schedule(() => "first")).resolves.toBe(
                "first",
            );

            // schedule and pump see 50 ms, inside the window that started
            // at 0. Every later read sees 150 ms, after it closed. A pump
            // that read the clock again before arming its timer computed a
            // wait below zero and left the queue asleep.
            clock
                .mockReturnValueOnce(50)
                .mockReturnValueOnce(50)
                .mockReturnValue(150);
            const second = limiter.schedule(() => "second");
            expect(limiter.pendingCount).toBe(1);
            expect(vi.getTimerCount()).toBe(1);

            await vi.advanceTimersByTimeAsync(50);
            await expect(second).resolves.toBe("second");
            expect(limiter.pendingCount).toBe(0);
            expect(vi.getTimerCount()).toBe(0);
        } finally {
            clock.mockRestore();
            vi.useRealTimers();
        }
    });

    it("clears the wake-up timer when the last queued task is aborted", async () => {
        vi.useFakeTimers();
        try {
            const limiter = createLimiter({
                maximumCallsPerInterval: 1,
                interval: 5_000,
            });
            let releaseRunning: (() => void) | undefined;
            const running = limiter.schedule(
                () =>
                    new Promise<string>((resolve) => {
                        releaseRunning = () => resolve("running");
                    }),
            );
            const controller = new AbortController();
            const queued = limiter.schedule(async () => "queued", {
                signal: controller.signal,
            });
            expect(vi.getTimerCount()).toBe(1);

            controller.abort("drop");
            await expect(queued).rejects.toBe("drop");
            expect(limiter.pendingCount).toBe(0);
            expect(vi.getTimerCount()).toBe(0);

            releaseRunning?.();
            await expect(running).resolves.toBe("running");
        } finally {
            vi.useRealTimers();
        }
    });

    it("rejects immediately when the signal is already aborted", async () => {
        const limiter = createLimiter();
        const controller = new AbortController();
        controller.abort("nope");
        let called = false;
        await expect(
            limiter.schedule(
                async () => {
                    called = true;
                    return "done";
                },
                { signal: controller.signal },
            ),
        ).rejects.toBe("nope");
        expect(called).toBe(false);
        expect(limiter.pendingCount).toBe(0);
    });

    it("aborts the signal passed to a running task", async () => {
        const limiter = createLimiter();
        const controller = new AbortController();
        let aborted = false;
        const promise = limiter.schedule(
            (signal) =>
                new Promise((resolve) => {
                    signal.addEventListener("abort", () => {
                        aborted = true;
                        resolve("late");
                    });
                }),
            { signal: controller.signal },
        );
        controller.abort("stop");
        await expect(promise).resolves.toBe("late");
        expect(aborted).toBe(true);
    });

    it("rejects when the task throws", async () => {
        const limiter = createLimiter({ concurrency: 1 });
        await expect(
            limiter.schedule(async () => {
                throw new Error("task");
            }),
        ).rejects.toThrow("task");
        await expect(limiter.schedule(async () => "next")).resolves.toBe(
            "next",
        );
    });

    it("stays inside the concurrency cap and the rolling window", async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.integer({ min: 1, max: 3 }),
                fc.integer({ min: 1, max: 3 }),
                fc.integer({ min: 1, max: 6 }),
                async (concurrency, maximumCallsPerInterval, taskCount) => {
                    vi.useFakeTimers();
                    try {
                        const interval = 100;
                        const limiter = createLimiter({
                            concurrency,
                            maximumCallsPerInterval,
                            interval,
                        });
                        let active = 0;
                        let highestActive = 0;
                        const starts: number[] = [];
                        const tasks = Array.from({ length: taskCount }, () =>
                            limiter.schedule(async () => {
                                active += 1;
                                highestActive = Math.max(highestActive, active);
                                starts.push(Date.now());
                                await new Promise<void>((resolve) => {
                                    setTimeout(resolve, 5);
                                });
                                active -= 1;
                            }),
                        );
                        await vi.advanceTimersByTimeAsync(taskCount * interval);
                        await Promise.all(tasks);
                        const withinWindow = starts.every((time) => {
                            const count = starts.filter(
                                (start) =>
                                    start > time - interval && start <= time,
                            ).length;
                            return count <= maximumCallsPerInterval;
                        });
                        return highestActive <= concurrency && withinWindow;
                    } finally {
                        vi.useRealTimers();
                    }
                },
            ),
            { numRuns: 12, seed: 20_261_130 },
        );
    });

    it("throws when options are not usable", () => {
        expect(() => createLimiter(null as never)).toThrow(TypeError);
        expect(() => createLimiter({ concurrency: 0 })).toThrow(RangeError);
        expect(() => createLimiter({ concurrency: 1.5 })).toThrow(RangeError);
        expect(() => createLimiter({ maximumCallsPerInterval: 1 })).toThrow(
            /interval/,
        );
        expect(() =>
            createLimiter({ maximumCallsPerInterval: 0, interval: 10 }),
        ).toThrow(RangeError);
        expect(() =>
            createLimiter({ maximumCallsPerInterval: 1, interval: 0 }),
        ).toThrow(/interval/);
        expect(() => createLimiter({ maximumQueueLength: -1 })).toThrow(
            RangeError,
        );
        expect(() => createLimiter({ interval: -5 })).toThrow(RangeError);

        const limiter = createLimiter({
            concurrency: Number.POSITIVE_INFINITY,
        });
        expect(() => limiter.schedule("nope" as never)).toThrow(/task/);
        expect(() =>
            limiter.schedule(async () => "done", null as never),
        ).toThrow(/options/);
        expect(() =>
            limiter.schedule(async () => "done", { signal: "x" as never }),
        ).toThrow(/signal/);
    });

    it("rejects an interval a timer would fire at once", () => {
        expect(() =>
            createLimiter({
                maximumCallsPerInterval: 1,
                interval: 2_147_483_648,
            }),
        ).toThrow(RangeError);
        expect(() =>
            createLimiter({
                maximumCallsPerInterval: 1,
                interval: 2_147_483_647,
            }),
        ).not.toThrow();
    });

    describe("a long queue", () => {
        const queueLength = 600;

        function countLongArrayScans(): {
            scans: () => number;
            restore: () => void;
        } {
            let scans = 0;
            const methods = ["shift", "indexOf", "splice"] as const;
            const spies = methods.map((method) => {
                const original = Array.prototype[method] as (
                    ...args: unknown[]
                ) => unknown;
                return vi
                    .spyOn(Array.prototype, method)
                    .mockImplementation(function (
                        this: unknown[],
                        ...args: unknown[]
                    ) {
                        if (this.length >= queueLength) scans += 1;
                        return original.apply(this, args);
                    });
            });
            return {
                scans: () => scans,
                restore: () => {
                    for (const spy of spies) spy.mockRestore();
                },
            };
        }

        it("starts and drops waiting tasks without searching or shifting an array", async () => {
            const counter = countLongArrayScans();
            try {
                const limiter = createLimiter({ concurrency: 1 });
                let release: (() => void) | undefined;
                const running = limiter.schedule(
                    () =>
                        new Promise<void>((resolve) => {
                            release = resolve;
                        }),
                );
                const controllers: AbortController[] = [];
                const results: Array<Promise<number | undefined>> = [];
                for (let index = 0; index < queueLength; index += 1) {
                    const controller = new AbortController();
                    controllers.push(controller);
                    results.push(
                        limiter
                            .schedule(() => index, {
                                signal: controller.signal,
                            })
                            .catch(() => undefined),
                    );
                }
                expect(limiter.pendingCount).toBe(queueLength);

                for (let index = queueLength - 1; index >= 0; index -= 2) {
                    controllers[index]?.abort();
                }
                expect(limiter.pendingCount).toBe(queueLength / 2);

                release?.();
                await running;
                const settled = await Promise.all(results);

                expect(settled.filter((value) => value !== undefined)).toEqual(
                    Array.from(
                        { length: queueLength / 2 },
                        (_, index) => index * 2,
                    ),
                );
                expect(limiter.pendingCount).toBe(0);
                expect(counter.scans()).toBe(0);
            } finally {
                counter.restore();
            }
        });
    });

    it("keeps first in, first out when waiting tasks are aborted from the front, middle, and back", async () => {
        const limiter = createLimiter({ concurrency: 1 });
        let release: (() => void) | undefined;
        const running = limiter.schedule(
            () =>
                new Promise<void>((resolve) => {
                    release = resolve;
                }),
        );
        const controllers = [0, 1, 2, 3, 4].map(() => new AbortController());
        const started: number[] = [];
        const results = controllers.map((controller, index) =>
            limiter
                .schedule(
                    () => {
                        started.push(index);
                        return index;
                    },
                    { signal: controller.signal },
                )
                .catch(() => -1),
        );

        controllers[2]?.abort();
        controllers[0]?.abort();
        controllers[4]?.abort();
        expect(limiter.pendingCount).toBe(2);

        release?.();
        await running;

        await expect(Promise.all(results)).resolves.toEqual([-1, 1, -1, 3, -1]);
        expect(started).toEqual([1, 3]);
        expect(limiter.pendingCount).toBe(0);
    });
});
