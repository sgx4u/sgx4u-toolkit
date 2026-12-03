import { describe, expect, it, vi } from "vitest";
import { withTimeout } from "../index.js";

describe("withTimeout", () => {
    it("returns the value and clears the timer when run finishes", async () => {
        vi.useFakeTimers();
        try {
            const value = await withTimeout({
                run: () => "done",
                timeout: 1_000,
            });
            expect(value).toBe("done");
            expect(vi.getTimerCount()).toBe(0);
        } finally {
            vi.useRealTimers();
        }
    });

    it("rejects with TimeoutError and aborts the signal", async () => {
        vi.useFakeTimers();
        try {
            let aborted = false;
            const promise = withTimeout({
                timeout: 25,
                run: (signal) =>
                    new Promise((resolve) => {
                        signal.addEventListener("abort", () => {
                            aborted = true;
                            resolve("late");
                        });
                    }),
            });
            const assertion = expect(promise).rejects.toMatchObject({
                name: "TimeoutError",
                message: "The operation was aborted due to timeout",
            });
            await vi.advanceTimersByTimeAsync(25);
            await assertion;
            expect(aborted).toBe(true);
            expect(vi.getTimerCount()).toBe(0);
        } finally {
            vi.useRealTimers();
        }
    });

    it("rejects with the caller reason and does not report a timeout", async () => {
        vi.useFakeTimers();
        try {
            const controller = new AbortController();
            const promise = withTimeout({
                timeout: 1_000,
                signal: controller.signal,
                run: (signal) =>
                    new Promise((_resolve, reject) => {
                        signal.addEventListener("abort", () => {
                            reject(signal.reason);
                        });
                    }),
            });
            const assertion = expect(promise).rejects.toBe("stopped");
            controller.abort("stopped");
            await vi.advanceTimersByTimeAsync(0);
            await assertion;
            expect(vi.getTimerCount()).toBe(0);
        } finally {
            vi.useRealTimers();
        }
    });

    it("rejects immediately when the caller signal is already aborted", async () => {
        const controller = new AbortController();
        controller.abort("already");
        let called = false;
        await expect(
            withTimeout({
                timeout: 1_000,
                signal: controller.signal,
                run: () => {
                    called = true;
                    return "done";
                },
            }),
        ).rejects.toBe("already");
        expect(called).toBe(true);
    });

    it("passes through a rejection from run and clears the timer", async () => {
        vi.useFakeTimers();
        try {
            await expect(
                withTimeout({
                    timeout: 1_000,
                    run: () => Promise.reject(new Error("boom")),
                }),
            ).rejects.toThrow("boom");
            expect(vi.getTimerCount()).toBe(0);
        } finally {
            vi.useRealTimers();
        }
    });

    it("observes a rejection when the timeout has already fired", async () => {
        await expect(
            withTimeout({
                timeout: 0,
                run: () => Promise.reject(new Error("late")),
            }),
        ).rejects.toMatchObject({ name: "TimeoutError" });
    });

    it("aborts immediately when timeout is 0", async () => {
        let aborted = false;
        await expect(
            withTimeout({
                timeout: 0,
                run: (signal) => {
                    aborted = signal.aborted;
                    return "done";
                },
            }),
        ).rejects.toMatchObject({ name: "TimeoutError" });
        expect(aborted).toBe(true);
    });

    it("throws when options are not usable", () => {
        expect(() => withTimeout(null as never)).toThrow(TypeError);
        expect(() => withTimeout({ run: "go" as never, timeout: 1 })).toThrow(
            /run/,
        );
        expect(() => withTimeout({ run: () => "done", timeout: -1 })).toThrow(
            RangeError,
        );
        expect(() =>
            withTimeout({
                run: () => "done",
                timeout: 1,
                signal: "nope" as never,
            }),
        ).toThrow(/signal/);
    });

    it("rejects a timeout a timer would fire at once", () => {
        expect(() =>
            withTimeout({ run: () => "done", timeout: 2_147_483_648 }),
        ).toThrow(RangeError);
    });
});
