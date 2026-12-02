import fc from "fast-check";
import { describe, expect, it, vi } from "vitest";
import { retry } from "../index.js";

const instant = {
    retries: 5,
    minimumDelay: 0,
    jitter: "none" as const,
    random: () => 0,
};

describe("retry", () => {
    it("returns the first successful value", async () => {
        const attempts: number[] = [];
        const value = await retry({
            ...instant,
            run: ({ attempt }) => {
                attempts.push(attempt);
                return "done";
            },
        });
        expect(value).toBe("done");
        expect(attempts).toEqual([1]);
    });

    it("calls run at most retries + 1 times and rethrows the last error", async () => {
        let calls = 0;
        await expect(
            retry({
                ...instant,
                retries: 2,
                run: () => {
                    calls += 1;
                    throw new TypeError("offline");
                },
            }),
        ).rejects.toThrow("offline");
        expect(calls).toBe(3);
    });

    it("retries a network TypeError and a timeout error by default", async () => {
        let calls = 0;
        const value = await retry({
            ...instant,
            retries: 2,
            run: () => {
                calls += 1;
                if (calls === 1) throw new TypeError("fetch failed");
                if (calls === 2) {
                    throw new DOMException(
                        "The operation was aborted due to timeout",
                        "TimeoutError",
                    );
                }
                return "recovered";
            },
        });
        expect(value).toBe("recovered");
        expect(calls).toBe(3);
    });

    it("does not retry an ordinary error unless shouldRetry says so", async () => {
        let calls = 0;
        await expect(
            retry({
                ...instant,
                run: () => {
                    calls += 1;
                    throw new Error("bug");
                },
            }),
        ).rejects.toThrow("bug");
        expect(calls).toBe(1);

        calls = 0;
        await expect(
            retry({
                ...instant,
                retries: 1,
                shouldRetry: () => true,
                run: () => {
                    calls += 1;
                    throw new Error("bug");
                },
            }),
        ).rejects.toThrow("bug");
        expect(calls).toBe(2);
    });

    it("returns the last retryable Response when attempts run out", async () => {
        let calls = 0;
        const result = await retry({
            ...instant,
            retries: 1,
            run: () => {
                calls += 1;
                return new Response(null, { status: calls === 1 ? 500 : 503 });
            },
        });
        expect(result).toBeInstanceOf(Response);
        expect((result as Response).status).toBe(503);
        expect(calls).toBe(2);
    });

    it("returns a successful Response without retrying it", async () => {
        let calls = 0;
        const result = await retry({
            ...instant,
            run: () => {
                calls += 1;
                return new Response("ok", { status: 200 });
            },
        });
        expect((result as Response).status).toBe(200);
        expect(calls).toBe(1);
    });

    it("retries 529 only for the llm preset", async () => {
        let defaultCalls = 0;
        const stopped = await retry({
            ...instant,
            preset: "default",
            run: () => {
                defaultCalls += 1;
                return new Response(null, { status: 529 });
            },
        });
        expect((stopped as Response).status).toBe(529);
        expect(defaultCalls).toBe(1);

        let llmCalls = 0;
        await retry({
            ...instant,
            retries: 1,
            preset: "llm",
            run: () => {
                llmCalls += 1;
                if (llmCalls === 1) return new Response(null, { status: 529 });
                return "ok";
            },
        });
        expect(llmCalls).toBe(2);
    });

    it("never retries the caller abort, even when shouldRetry returns true", async () => {
        const controller = new AbortController();
        controller.abort("stopped");
        let calls = 0;
        await expect(
            retry({
                ...instant,
                signal: controller.signal,
                shouldRetry: () => true,
                run: () => {
                    calls += 1;
                    return "done";
                },
            }),
        ).rejects.toBe("stopped");
        expect(calls).toBe(0);
    });

    it("aborts the attempt signal and rejects with the caller reason", async () => {
        vi.useFakeTimers();
        try {
            const controller = new AbortController();
            let sawAbort = false;
            const promise = retry({
                ...instant,
                minimumDelay: 1_000,
                jitter: "none",
                signal: controller.signal,
                run: ({ signal }) =>
                    new Promise((resolve) => {
                        signal.addEventListener("abort", () => {
                            sawAbort = true;
                            resolve("late");
                        });
                    }),
            });
            const assertion = expect(promise).rejects.toBe("stopped");
            controller.abort("stopped");
            await vi.advanceTimersByTimeAsync(0);
            await assertion;
            expect(sawAbort).toBe(true);
        } finally {
            vi.useRealTimers();
        }
    });

    it("aborts an attempt when its timeout fires and then retries", async () => {
        vi.useFakeTimers();
        try {
            let calls = 0;
            const promise = retry({
                retries: 1,
                minimumDelay: 0,
                jitter: "none",
                timeout: 20,
                run: ({ signal }) => {
                    calls += 1;
                    if (calls === 1) {
                        return new Promise((resolve) => {
                            signal.addEventListener("abort", () => {
                                resolve("ignored");
                            });
                        });
                    }
                    return "done";
                },
            });
            await vi.advanceTimersByTimeAsync(20);
            await expect(promise).resolves.toBe("done");
            expect(calls).toBe(2);
        } finally {
            vi.useRealTimers();
        }
    });

    it("treats a server delay as a minimum and does not let jitter shorten it", async () => {
        vi.useFakeTimers();
        try {
            const delays: number[] = [];
            const promise = retry({
                retries: 1,
                minimumDelay: 100,
                maximumDelay: 10_000,
                factor: 2,
                jitter: "full",
                random: () => 0,
                run: ({ attempt }) => {
                    if (attempt === 1) {
                        return new Response(null, {
                            status: 429,
                            headers: { "retry-after": "2" },
                        });
                    }
                    return "done";
                },
                onRetry: ({ delay }) => {
                    delays.push(delay);
                },
            });
            await vi.advanceTimersByTimeAsync(2_000);
            await expect(promise).resolves.toBe("done");
            expect(delays).toEqual([2_000]);
        } finally {
            vi.useRealTimers();
        }
    });

    it("adds jitter on top of a server delay and caps it", async () => {
        vi.useFakeTimers();
        try {
            const delays: number[] = [];
            const promise = retry({
                retries: 1,
                minimumDelay: 500,
                maximumDelay: 1_000,
                jitter: "full",
                random: () => 1,
                run: ({ attempt }) => {
                    if (attempt === 1) {
                        return new Response(null, {
                            status: 503,
                            headers: { "retry-after": "1" },
                        });
                    }
                    return "done";
                },
                onRetry: ({ delay }) => {
                    delays.push(delay);
                },
            });
            await vi.advanceTimersByTimeAsync(1_000);
            await expect(promise).resolves.toBe("done");
            // 1000ms server delay plus the 500ms exponential, capped at 1000.
            expect(delays).toEqual([1_000]);
        } finally {
            vi.useRealTimers();
        }
    });

    it("uses getRetryDelay and falls through when it returns undefined", async () => {
        vi.useFakeTimers();
        try {
            const delays: number[] = [];
            const promise = retry({
                retries: 2,
                minimumDelay: 0,
                jitter: "none",
                getRetryDelay: ({ attempt }) =>
                    attempt === 1 ? 40 : undefined,
                run: ({ attempt }) => {
                    if (attempt < 3) {
                        return new Response(null, {
                            status: 429,
                            headers: { "retry-after": "1" },
                        });
                    }
                    return "done";
                },
                onRetry: ({ delay }) => {
                    delays.push(delay);
                },
            });
            await vi.advanceTimersByTimeAsync(1_100);
            await expect(promise).resolves.toBe("done");
            expect(delays).toEqual([40, 1_000]);
        } finally {
            vi.useRealTimers();
        }
    });

    it("ignores Retry-After when respectRetryAfter is false", async () => {
        vi.useFakeTimers();
        try {
            const delays: number[] = [];
            const promise = retry({
                retries: 1,
                minimumDelay: 15,
                maximumDelay: 15,
                jitter: "none",
                respectRetryAfter: false,
                run: ({ attempt }) => {
                    if (attempt === 1) {
                        return new Response(null, {
                            status: 429,
                            headers: { "retry-after": "30" },
                        });
                    }
                    return "done";
                },
                onRetry: ({ delay }) => {
                    delays.push(delay);
                },
            });
            await vi.advanceTimersByTimeAsync(15);
            await expect(promise).resolves.toBe("done");
            expect(delays).toEqual([15]);
        } finally {
            vi.useRealTimers();
        }
    });

    it("shortens a wait so it ends inside the time budget", async () => {
        vi.useFakeTimers();
        try {
            let calls = 0;
            const promise = retry({
                retries: 3,
                minimumDelay: 0,
                jitter: "none",
                maximumElapsedTime: 30,
                run: () => {
                    calls += 1;
                    return new Response(null, {
                        status: 429,
                        headers: { "retry-after": "1" },
                    });
                },
            });
            await vi.advanceTimersByTimeAsync(30);
            const result = await promise;
            expect((result as Response).status).toBe(429);
            expect(calls).toBe(1);
        } finally {
            vi.useRealTimers();
        }
    });

    it("refuses an attempt whose timeout would end after the budget", async () => {
        await expect(
            retry({
                retries: 2,
                timeout: 100,
                maximumElapsedTime: 40,
                run: () => "done",
            }),
        ).rejects.toMatchObject({ name: "TimeoutError" });
    });

    it("caps the total wait at maximumElapsedTime", async () => {
        vi.useFakeTimers();
        try {
            const delays: number[] = [];
            const promise = retry({
                retries: 1,
                minimumDelay: 0,
                jitter: "none",
                maximumDelay: 10_000,
                maximumElapsedTime: 25,
                run: ({ attempt }) => {
                    if (attempt === 1) {
                        return new Response(null, {
                            status: 429,
                            headers: { "retry-after": "10" },
                        });
                    }
                    return "done";
                },
                onRetry: ({ delay }) => {
                    delays.push(delay);
                },
            });
            await vi.advanceTimersByTimeAsync(25);
            const result = await promise;
            expect(result).toBeInstanceOf(Response);
            expect((result as Response).status).toBe(429);
            expect(delays).toEqual([25]);
            expect(
                delays.reduce((sum, delay) => sum + delay, 0),
            ).toBeLessThanOrEqual(25);
        } finally {
            vi.useRealTimers();
        }
    });

    it("cancels a wait when the caller aborts", async () => {
        vi.useFakeTimers();
        try {
            const controller = new AbortController();
            const promise = retry({
                retries: 1,
                minimumDelay: 5_000,
                jitter: "none",
                signal: controller.signal,
                run: () => {
                    throw new TypeError("offline");
                },
            });
            const assertion = expect(promise).rejects.toBe("halt");
            await vi.advanceTimersByTimeAsync(10);
            controller.abort("halt");
            await vi.advanceTimersByTimeAsync(0);
            await assertion;
        } finally {
            vi.useRealTimers();
        }
    });

    it("throws when options are not usable", async () => {
        expect(() => retry(null as never)).toThrow(TypeError);
        expect(() => retry([() => "done"] as never)).toThrow(
            'retry: expected "options" to be an object, but received',
        );
        expect(() =>
            retry({ run: () => "done", minimumDelay: 600, maximumDelay: 500 }),
        ).toThrow(
            'retry: expected "options.minimumDelay" to be less than or equal to `options.maximumDelay` (500), but received 600.',
        );
        expect(() =>
            retry({ run: () => "done", minimumDelay: 40_000 }),
        ).toThrow(RangeError);
        expect(() => retry({ run: "nope" as never })).toThrow(/run/);
        expect(() => retry({ run: () => "done", retries: -1 })).toThrow(
            RangeError,
        );
        expect(() =>
            retry({ run: () => "done", retries: "2" as never }),
        ).toThrow(TypeError);
        expect(() =>
            retry({ run: () => "done", factor: "2" as never }),
        ).toThrow(TypeError);
        expect(() =>
            retry({ run: () => "done", factor: Number.POSITIVE_INFINITY }),
        ).toThrow(RangeError);
        expect(() => retry({ run: () => "done", retries: 1.2 })).toThrow(
            /retries/,
        );
        expect(() =>
            retry({ run: () => "done", jitter: "fullish" as never }),
        ).toThrow(/jitter/);
        expect(() =>
            retry({ run: () => "done", preset: "chat" as never }),
        ).toThrow(/preset/);
        expect(() =>
            retry({ run: () => "done", signal: "x" as never }),
        ).toThrow(/signal/);
        expect(() =>
            retry({ run: () => "done", respectRetryAfter: "yes" as never }),
        ).toThrow(/respectRetryAfter/);
        expect(() =>
            retry({ run: () => "done", shouldRetry: true as never }),
        ).toThrow(/shouldRetry/);
        expect(() =>
            retry({ run: () => "done", onRetry: true as never }),
        ).toThrow(/onRetry/);
        expect(() =>
            retry({ run: () => "done", getRetryDelay: 1 as never }),
        ).toThrow(/getRetryDelay/);
        expect(() => retry({ run: () => "done", random: 1 as never })).toThrow(
            /random/,
        );
        expect(() => retry({ run: () => "done", factor: 0 })).toThrow(/factor/);
        expect(() => retry({ run: () => "done", timeout: -5 })).toThrow(
            /timeout/,
        );
        expect(() =>
            retry({ run: () => "done", maximumElapsedTime: -1 }),
        ).toThrow(/maximumElapsedTime/);
        await expect(
            retry({
                ...instant,
                retries: 1,
                shouldRetry: () => "yes" as never,
                run: () => {
                    throw new Error("nope");
                },
            }),
        ).rejects.toThrow(/shouldRetry/);
        await expect(
            retry({
                ...instant,
                retries: 1,
                getRetryDelay: () => -1,
                run: () => new Response(null, { status: 500 }),
            }),
        ).rejects.toThrow(/getRetryDelay/);
    });

    it("stops when the caller aborts inside shouldRetry", async () => {
        const controller = new AbortController();
        await expect(
            retry({
                ...instant,
                signal: controller.signal,
                shouldRetry: () => {
                    controller.abort("during");
                    return true;
                },
                run: () => {
                    throw new Error("failed");
                },
            }),
        ).rejects.toBe("during");

        const responseController = new AbortController();
        await expect(
            retry({
                ...instant,
                signal: responseController.signal,
                shouldRetry: () => {
                    responseController.abort("during-response");
                    return false;
                },
                run: () => new Response(null, { status: 200 }),
            }),
        ).rejects.toBe("during-response");
    });

    it("throws when jitter's random value is not finite for a server delay", async () => {
        await expect(
            retry({
                ...instant,
                minimumDelay: 100,
                jitter: "full",
                random: () => Number.NaN,
                run: () =>
                    new Response(null, {
                        status: 429,
                        headers: { "retry-after": "1" },
                    }),
            }),
        ).rejects.toThrow(RangeError);
    });

    it("adds equal jitter on top of a server delay", async () => {
        vi.useFakeTimers();
        try {
            const delays: number[] = [];
            const promise = retry({
                retries: 1,
                minimumDelay: 100,
                maximumDelay: 10_000,
                jitter: "equal",
                random: () => 1,
                run: ({ attempt }) => {
                    if (attempt === 1) {
                        return new Response(null, {
                            status: 429,
                            headers: { "retry-after": "1" },
                        });
                    }
                    return "done";
                },
                onRetry: ({ delay }) => {
                    delays.push(delay);
                },
            });
            await vi.advanceTimersByTimeAsync(1_050);
            await expect(promise).resolves.toBe("done");
            expect(delays).toEqual([1_050]);
        } finally {
            vi.useRealTimers();
        }
    });

    it("lets onRetry throw instead of swallowing it", async () => {
        await expect(
            retry({
                ...instant,
                retries: 1,
                onRetry: () => {
                    throw new Error("listener");
                },
                run: () => {
                    throw new TypeError("offline");
                },
            }),
        ).rejects.toThrow("listener");
    });

    it("calls run at most retries + 1 times", async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.integer({ min: 0, max: 4 }),
                async (retries) => {
                    let calls = 0;
                    await retry({
                        retries,
                        minimumDelay: 0,
                        jitter: "none",
                        run: () => {
                            calls += 1;
                            throw new TypeError("offline");
                        },
                    }).catch(() => undefined);
                    return calls === retries + 1;
                },
            ),
            { numRuns: 12, seed: 20_261_130 },
        );
    });

    it("keeps the total wait inside maximumElapsedTime", async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.integer({ min: 1, max: 200 }),
                fc.integer({ min: 0, max: 5_000 }),
                async (budget, serverDelay) => {
                    vi.useFakeTimers();
                    try {
                        const delays: number[] = [];
                        const promise = retry({
                            retries: 4,
                            minimumDelay: 0,
                            jitter: "none",
                            maximumDelay: 10_000,
                            maximumElapsedTime: budget,
                            getRetryDelay: () => serverDelay,
                            run: ({ attempt }) => {
                                if (attempt < 5) {
                                    return new Response(null, { status: 429 });
                                }
                                return "done";
                            },
                            onRetry: ({ delay }) => {
                                delays.push(delay);
                            },
                        });
                        await vi.advanceTimersByTimeAsync(budget + 1);
                        await promise.catch(() => undefined);
                        const waited = delays.reduce(
                            (sum, delay) => sum + delay,
                            0,
                        );
                        return waited <= budget;
                    } finally {
                        vi.useRealTimers();
                    }
                },
            ),
            { numRuns: 12, seed: 20_261_130 },
        );
    });

    it("does not let jitter shorten a server delay below the caps", async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.integer({ min: 0, max: 400 }),
                fc.integer({ min: 0, max: 400 }),
                fc.integer({ min: 1, max: 400 }),
                fc.double({ min: 0, max: 1, noNaN: true }),
                async (serverDelay, maximumDelay, budget, randomUnit) => {
                    vi.useFakeTimers();
                    try {
                        const delays: number[] = [];
                        const promise = retry({
                            retries: 1,
                            minimumDelay: Math.min(50, maximumDelay),
                            maximumDelay,
                            jitter: "full",
                            random: () => randomUnit,
                            maximumElapsedTime: budget,
                            getRetryDelay: () => serverDelay,
                            run: ({ attempt }) => {
                                if (attempt === 1) {
                                    return new Response(null, { status: 503 });
                                }
                                return "done";
                            },
                            onRetry: ({ delay }) => {
                                delays.push(delay);
                            },
                        });
                        await vi.advanceTimersByTimeAsync(
                            budget + maximumDelay,
                        );
                        await promise.catch(() => undefined);
                        if (delays.length === 0) return budget === 0;
                        const floor = Math.min(
                            serverDelay,
                            maximumDelay,
                            budget,
                        );
                        const ceiling = Math.min(maximumDelay, budget);
                        return delays[0]! >= floor && delays[0]! <= ceiling;
                    } finally {
                        vi.useRealTimers();
                    }
                },
            ),
            { numRuns: 16, seed: 20_261_130 },
        );
    });

    it("passes an already aborted signal when the timeout is 0", async () => {
        let aborted = false;
        await expect(
            retry({
                ...instant,
                retries: 0,
                timeout: 0,
                run: ({ signal }) => {
                    aborted = signal.aborted;
                    return "done";
                },
            }),
        ).rejects.toMatchObject({ name: "TimeoutError" });
        expect(aborted).toBe(true);
    });

    describe("timer range", () => {
        const longest = 2_147_483_647;

        it("rejects a timeout or maximum delay a timer would fire at once", () => {
            // setTimeout turns a delay above 2^31 - 1 into 1 millisecond.
            expect(() =>
                retry({ run: () => "done", timeout: longest + 1 }),
            ).toThrow(
                'retry: expected "options.timeout" to be a finite number greater than or equal to 0 and less than or equal to 2147483647, but received 2147483648.',
            );
            expect(() =>
                retry({
                    run: () => "done",
                    maximumDelay: longest + 1,
                }),
            ).toThrow(RangeError);
            expect(() =>
                retry({
                    run: () => "done",
                    minimumDelay: longest + 1,
                    maximumDelay: longest + 2,
                }),
            ).toThrow(/maximumDelay/);
        });

        it("accepts the longest delay a timer allows", async () => {
            await expect(
                retry({
                    run: () => "done",
                    timeout: longest,
                    minimumDelay: longest,
                    maximumDelay: longest,
                }),
            ).resolves.toBe("done");
        });

        it("keeps a long timeout from firing early", async () => {
            vi.useFakeTimers();
            try {
                let aborted = false;
                const pending = retry({
                    retries: 0,
                    timeout: longest,
                    run: ({ signal }) =>
                        new Promise<string>((resolve) => {
                            signal.addEventListener("abort", () => {
                                aborted = true;
                            });
                            setTimeout(() => {
                                resolve("done");
                            }, longest - 1);
                        }),
                });
                await vi.advanceTimersByTimeAsync(longest - 1);
                await expect(pending).resolves.toBe("done");
                expect(aborted).toBe(false);
            } finally {
                vi.useRealTimers();
            }
        });
    });

    describe("discarded responses", () => {
        function responseWithBody(status: number): {
            response: Response;
            cancelled: () => boolean;
        } {
            let cancelled = false;
            const body = new ReadableStream<Uint8Array>({
                cancel() {
                    cancelled = true;
                },
            });
            return {
                response: new Response(body, { status }),
                cancelled: () => cancelled,
            };
        }

        it("cancels the body of a response the next attempt replaces", async () => {
            const first = responseWithBody(503);
            const second = responseWithBody(200);
            const responses = [first, second];

            const result = await retry({
                ...instant,
                run: ({ attempt }) =>
                    (responses[attempt - 1] as typeof first).response,
            });

            expect(result).toBe(second.response);
            expect(first.cancelled()).toBe(true);
            expect(second.cancelled()).toBe(false);
        });

        it("leaves the response it returns after the retries run out", async () => {
            const first = responseWithBody(503);
            const last = responseWithBody(503);
            const responses = [first, last];

            const result = await retry({
                ...instant,
                retries: 1,
                run: ({ attempt }) =>
                    (responses[attempt - 1] as typeof first).response,
            });

            expect(result).toBe(last.response);
            expect(first.cancelled()).toBe(true);
            expect(last.cancelled()).toBe(false);
        });

        it("leaves the response it returns when the time budget ends the wait", async () => {
            vi.useFakeTimers();
            try {
                const only = responseWithBody(503);
                const pending = retry({
                    retries: 5,
                    minimumDelay: 100,
                    maximumDelay: 100,
                    jitter: "none",
                    maximumElapsedTime: 100,
                    run: () => only.response,
                });
                await vi.advanceTimersByTimeAsync(100);

                await expect(pending).resolves.toBe(only.response);
                expect(only.cancelled()).toBe(false);
            } finally {
                vi.useRealTimers();
            }
        });

        it("cancels the body when an abort ends the wait", async () => {
            vi.useFakeTimers();
            try {
                const only = responseWithBody(503);
                const controller = new AbortController();
                const pending = retry({
                    retries: 3,
                    minimumDelay: 1_000,
                    jitter: "none",
                    signal: controller.signal,
                    run: () => only.response,
                });
                const rejection = expect(pending).rejects.toThrow("stop");
                await vi.advanceTimersByTimeAsync(10);
                controller.abort(new Error("stop"));

                await rejection;
                expect(only.cancelled()).toBe(true);
            } finally {
                vi.useRealTimers();
            }
        });

        it("ignores a body the caller already read", async () => {
            let calls = 0;
            const result = await retry({
                ...instant,
                run: async () => {
                    calls += 1;
                    const response = new Response("busy", { status: 503 });
                    if (calls === 1) await response.text();
                    return calls === 1 ? response : "done";
                },
            });

            expect(result).toBe("done");
            expect(calls).toBe(2);
        });
    });
});
