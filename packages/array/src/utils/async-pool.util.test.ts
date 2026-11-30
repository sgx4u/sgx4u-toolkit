import { describe, expect, it } from "vitest";
import { runInPool } from "./async-pool.util.js";

describe("runInPool", () => {
    it("rejects a signal that is already aborted and does not start work", async () => {
        const controller = new AbortController();
        const reason = new Error("stopped");
        controller.abort(reason);
        let started = 0;

        await expect(
            runInPool({
                items: [1, 2, 3],
                work: {
                    concurrency: 2,
                    signal: controller.signal,
                    stopOnError: true,
                },
                worker: () => {
                    started += 1;
                    return 1;
                },
            }),
        ).rejects.toBe(reason);
        expect(started).toBe(0);
    });

    it("rejects an empty run when the signal is already aborted", async () => {
        const controller = new AbortController();
        const reason = new Error("stopped");
        controller.abort(reason);

        await expect(
            runInPool({
                items: [],
                work: {
                    concurrency: 1,
                    signal: controller.signal,
                    stopOnError: true,
                },
                worker: () => 1,
            }),
        ).rejects.toBe(reason);
    });
});
