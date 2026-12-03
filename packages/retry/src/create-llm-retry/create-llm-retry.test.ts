import { describe, expect, it, vi } from "vitest";
import { createLLMRetry } from "../rate-limit-headers.js";

describe("createLLMRetry", () => {
    it("retries 529 and a GitHub 403 that carries a reset", async () => {
        const client = createLLMRetry({
            retries: 1,
            minimumDelay: 0,
            jitter: "none",
        });
        let overloadedCalls = 0;
        await expect(
            client.retry({
                run: () => {
                    overloadedCalls += 1;
                    if (overloadedCalls === 1) {
                        return new Response(null, { status: 529 });
                    }
                    return "ok";
                },
            }),
        ).resolves.toBe("ok");

        let githubCalls = 0;
        await expect(
            client.retry({
                run: () => {
                    githubCalls += 1;
                    if (githubCalls === 1) {
                        return new Response(null, {
                            status: 403,
                            headers: {
                                "x-ratelimit-remaining": "0",
                                "x-ratelimit-reset": String(
                                    Math.floor(Date.now() / 1_000) + 1,
                                ),
                                "x-github-request-id": "example",
                            },
                        });
                    }
                    return "ok";
                },
            }),
        ).resolves.toBe("ok");
        expect(githubCalls).toBe(2);
    });

    it("waits for the longer of Retry-After and a rate-limit reset", async () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-11-26T22:00:00.000Z"));
        try {
            const client = createLLMRetry({
                retries: 1,
                minimumDelay: 0,
                maximumDelay: 400_000,
                jitter: "none",
                random: () => 0,
            });
            const delays: number[] = [];
            const promise = client.retry({
                run: ({ attempt }) => {
                    if (attempt === 1) {
                        return new Response(null, {
                            status: 429,
                            headers: {
                                "retry-after": "2",
                                "x-ratelimit-reset-requests": "6m0s",
                            },
                        });
                    }
                    return "done";
                },
                onRetry: ({ delay }) => {
                    delays.push(delay);
                },
            });
            await vi.advanceTimersByTimeAsync(360_000);
            await expect(promise).resolves.toBe("done");
            expect(delays).toEqual([360_000]);
        } finally {
            vi.useRealTimers();
        }
    });

    it("reads a Gemini body once and skips a per-day quota", async () => {
        let reads = 0;
        const client = createLLMRetry({
            retries: 1,
            minimumDelay: 0,
            jitter: "none",
            readBody: async () => {
                reads += 1;
                return {
                    error: {
                        details: [
                            {
                                "@type":
                                    "type.googleapis.com/google.rpc.RetryInfo",
                                retryDelay: "14s",
                            },
                            {
                                "@type":
                                    "type.googleapis.com/google.rpc.QuotaFailure",
                                violations: [{ quotaId: "RequestsPerDay" }],
                            },
                        ],
                    },
                };
            },
        });
        const response = await client.retry({
            run: () => new Response(null, { status: 429 }),
        });
        expect((response as Response).status).toBe(429);
        expect(reads).toBe(1);
    });

    it("does not retry an Anthropic spend cap that has no reset header", async () => {
        let calls = 0;
        const client = createLLMRetry({
            retries: 3,
            minimumDelay: 0,
            jitter: "none",
            readBody: async () => ({
                type: "error",
                error: {
                    type: "rate_limit_error",
                    message: "You have exceeded your spend limit.",
                },
            }),
        });
        const response = await client.retry({
            run: () => {
                calls += 1;
                return new Response(null, { status: 429 });
            },
        });
        expect((response as Response).status).toBe(429);
        expect(calls).toBe(1);
    });

    it("treats a spend-cap message on the body itself as non-retryable", async () => {
        let calls = 0;
        const client = createLLMRetry({
            retries: 3,
            minimumDelay: 0,
            jitter: "none",
            readBody: async () => ({
                type: "billing_error",
                message: "Your credit balance is too low.",
            }),
        });
        const response = await client.retry({
            run: () => {
                calls += 1;
                return new Response(null, { status: 429 });
            },
        });
        expect((response as Response).status).toBe(429);
        expect(calls).toBe(1);
    });

    it.each([
        {
            scenario: "a string body that mentions a spend cap",
            body: "You have exceeded your spend limit.",
            expectedCalls: 1,
        },
        {
            scenario: "an HTML string body that mentions a billing cap",
            body: "<html><body>Your billing cap has been reached.</body></html>",
            expectedCalls: 1,
        },
        {
            scenario: "a string body that only mentions a rate limit",
            body: "Rate limit exceeded. Please try again later.",
            expectedCalls: 2,
        },
        {
            scenario: "an empty string body",
            body: "",
            expectedCalls: 2,
        },
        {
            scenario: "a numeric body",
            body: 429,
            expectedCalls: 2,
        },
        {
            scenario: "an array body that mentions a spend cap",
            body: ["You have exceeded your spend limit."],
            expectedCalls: 2,
        },
        {
            scenario: "a boolean body",
            body: true,
            expectedCalls: 2,
        },
        {
            scenario: "a null body",
            body: null,
            expectedCalls: 2,
        },
    ])(
        "decides whether to retry a 429 from $scenario",
        async ({ body, expectedCalls }) => {
            let calls = 0;
            const client = createLLMRetry({
                retries: 1,
                minimumDelay: 0,
                jitter: "none",
                readBody: async () => body,
            });
            const response = await client.retry({
                run: () => {
                    calls += 1;
                    return new Response(null, { status: 429 });
                },
            });
            expect((response as Response).status).toBe(429);
            expect(calls).toBe(expectedCalls);
        },
    );

    it("uses a caller delay when it is longer than the headers", async () => {
        vi.useFakeTimers();
        try {
            const delays: number[] = [];
            const client = createLLMRetry({
                retries: 1,
                minimumDelay: 0,
                maximumDelay: 5_000,
                jitter: "none",
                getRetryDelay: () => 80,
            });
            const promise = client.retry({
                run: ({ attempt }) => {
                    if (attempt === 1) {
                        return new Response(null, {
                            status: 429,
                            headers: { "retry-after": "0" },
                        });
                    }
                    return "done";
                },
                onRetry: ({ delay }) => {
                    delays.push(delay);
                },
            });
            await vi.advanceTimersByTimeAsync(80);
            await expect(promise).resolves.toBe("done");
            expect(delays).toEqual([80]);
        } finally {
            vi.useRealTimers();
        }
    });

    it("retries a network TypeError and a Gemini retryDelay", async () => {
        const network = createLLMRetry({
            retries: 1,
            minimumDelay: 0,
            jitter: "none",
        });
        let networkCalls = 0;
        await expect(
            network.retry({
                run: () => {
                    networkCalls += 1;
                    if (networkCalls === 1) throw new TypeError("fetch failed");
                    return "ok";
                },
            }),
        ).resolves.toBe("ok");
        expect(networkCalls).toBe(2);

        let timeoutCalls = 0;
        await expect(
            network.retry({
                retries: 0,
                run: () => {
                    timeoutCalls += 1;
                    throw new DOMException(
                        "The operation was aborted due to timeout",
                        "TimeoutError",
                    );
                },
            }),
        ).rejects.toMatchObject({ name: "TimeoutError" });
        expect(timeoutCalls).toBe(1);

        vi.useFakeTimers();
        try {
            const client = createLLMRetry({
                retries: 1,
                minimumDelay: 0,
                maximumDelay: 20_000,
                jitter: "none",
                readBody: async () => ({
                    error: {
                        details: [
                            {
                                "@type":
                                    "type.googleapis.com/google.rpc.RetryInfo",
                                retryDelay: "14s",
                            },
                        ],
                    },
                }),
            });
            const delays: number[] = [];
            const promise = client.retry({
                run: ({ attempt }) => {
                    if (attempt === 1) {
                        return new Response(null, { status: 429 });
                    }
                    return "done";
                },
                onRetry: ({ delay }) => {
                    delays.push(delay);
                },
            });
            await vi.advanceTimersByTimeAsync(14_000);
            await expect(promise).resolves.toBe("done");
            expect(delays).toEqual([14_000]);
        } finally {
            vi.useRealTimers();
        }
    });

    describe("with respectRetryAfter set to false", () => {
        async function firstDelay({
            headers,
            readBody,
        }: {
            headers: Record<string, string>;
            readBody?: (response: Response) => Promise<unknown>;
        }): Promise<number | undefined> {
            vi.useFakeTimers();
            try {
                const client = createLLMRetry({
                    retries: 1,
                    minimumDelay: 0,
                    maximumDelay: 60_000,
                    jitter: "none",
                    respectRetryAfter: false,
                    ...(readBody === undefined ? {} : { readBody }),
                });
                const delays: number[] = [];
                const promise = client.retry({
                    run: ({ attempt }) => {
                        if (attempt === 1) {
                            return new Response(null, { status: 429, headers });
                        }
                        return "done";
                    },
                    onRetry: ({ delay }) => {
                        delays.push(delay);
                    },
                });
                await vi.advanceTimersByTimeAsync(60_000);
                await expect(promise).resolves.toBe("done");
                return delays[0];
            } finally {
                vi.useRealTimers();
            }
        }

        it.each([
            {
                scenario: "a provider reset header still waits",
                headers: { "x-ratelimit-reset-tokens": "2s" },
                expected: 2_000,
            },
            {
                scenario: "a bare Retry-After is ignored",
                headers: { "retry-after": "5" },
                expected: 0,
            },
            {
                scenario: "a bare retry-after-ms is ignored",
                headers: { "retry-after-ms": "5000" },
                expected: 0,
            },
            {
                scenario:
                    "a shorter provider reset survives a longer Retry-After",
                headers: {
                    "retry-after": "30",
                    "x-ratelimit-reset-tokens": "2s",
                },
                expected: 2_000,
            },
            {
                scenario:
                    "a shorter provider reset survives a longer retry-after-ms",
                headers: {
                    "retry-after-ms": "9000",
                    "x-ratelimit-reset-requests": "1s",
                },
                expected: 1_000,
            },
            {
                scenario: "a provider reset longer than Retry-After is kept",
                headers: {
                    "retry-after": "1",
                    "x-ratelimit-reset-tokens": "3s",
                },
                expected: 3_000,
            },
        ])("$scenario", async ({ headers, expected }) => {
            await expect(firstDelay({ headers })).resolves.toBe(expected);
        });

        it("still waits for a Gemini retryDelay in the body", async () => {
            await expect(
                firstDelay({
                    headers: { "retry-after": "40" },
                    readBody: async () => ({
                        error: {
                            details: [
                                {
                                    "@type":
                                        "type.googleapis.com/google.rpc.RetryInfo",
                                    retryDelay: "7s",
                                },
                            ],
                        },
                    }),
                }),
            ).resolves.toBe(7_000);
        });
    });

    it("ignores an explicit undefined option and keeps the bound default", async () => {
        const client = createLLMRetry({
            retries: 1,
            minimumDelay: 0,
            jitter: "none",
        });
        let calls = 0;
        await expect(
            client.retry({
                retries: undefined,
                run: () => {
                    calls += 1;
                    if (calls === 1) throw new TypeError("offline");
                    return "ok";
                },
            } as unknown as Parameters<typeof client.retry>[0]),
        ).resolves.toBe("ok");
        expect(calls).toBe(2);
    });

    it("lets a caller shouldRetry replace the preset decision", async () => {
        let calls = 0;
        const client = createLLMRetry({
            retries: 2,
            minimumDelay: 0,
            jitter: "none",
            shouldRetry: () => false,
        });
        await expect(
            client.retry({
                run: () => {
                    calls += 1;
                    throw new TypeError("offline");
                },
            }),
        ).rejects.toThrow("offline");
        expect(calls).toBe(1);
    });

    it("throws when options are not usable", () => {
        expect(() => createLLMRetry(null as never)).toThrow(TypeError);
        expect(() => createLLMRetry({ readBody: true as never })).toThrow(
            /readBody/,
        );
        expect(() => createLLMRetry({ shouldRetry: true as never })).toThrow(
            /shouldRetry/,
        );
        expect(() => createLLMRetry({ getRetryDelay: true as never })).toThrow(
            /getRetryDelay/,
        );
        expect(() => createLLMRetry({ retries: -1 })).toThrow(RangeError);
    });

    describe("readBody", () => {
        it("is not called for a success response, whose body stays unread", async () => {
            const readStatuses: number[] = [];
            const client = createLLMRetry({
                retries: 1,
                minimumDelay: 0,
                jitter: "none",
                readBody: async (response) => {
                    readStatuses.push(response.status);
                    return response.json();
                },
            });

            const response = (await client.retry({
                run: () => new Response('{"ok":true}', { status: 200 }),
            })) as Response;

            expect(readStatuses).toEqual([]);
            expect(response.bodyUsed).toBe(false);
            await expect(response.json()).resolves.toEqual({ ok: true });
        });

        it("keeps retrying when the body cannot be read", async () => {
            let calls = 0;
            const client = createLLMRetry({
                retries: 2,
                minimumDelay: 0,
                jitter: "none",
                readBody: (response) => response.clone().json(),
            });

            const response = (await client.retry({
                run: () => {
                    calls += 1;
                    return new Response("<html>busy</html>", { status: 429 });
                },
            })) as Response;

            expect(calls).toBe(3);
            expect(response.status).toBe(429);
        });

        it("keeps the header delay when the body reader throws", async () => {
            vi.useFakeTimers();
            try {
                let calls = 0;
                const client = createLLMRetry({
                    retries: 1,
                    minimumDelay: 0,
                    jitter: "none",
                    readBody: () => {
                        throw new Error("boom");
                    },
                });
                const pending = client.retry({
                    run: () => {
                        calls += 1;
                        return calls === 1
                            ? new Response(null, {
                                  status: 429,
                                  headers: { "retry-after": "2" },
                              })
                            : "done";
                    },
                });

                await vi.advanceTimersByTimeAsync(1_999);
                expect(calls).toBe(1);
                await vi.advanceTimersByTimeAsync(1);
                await expect(pending).resolves.toBe("done");
            } finally {
                vi.useRealTimers();
            }
        });
    });
});
