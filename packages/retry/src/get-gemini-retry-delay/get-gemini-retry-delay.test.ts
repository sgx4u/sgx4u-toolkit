import { describe, expect, it } from "vitest";
import { getGeminiRetryDelay } from "../rate-limit-headers.js";

describe("getGeminiRetryDelay", () => {
    it("reads a protobuf retryDelay", () => {
        expect(
            getGeminiRetryDelay({
                error: {
                    status: "RESOURCE_EXHAUSTED",
                    details: [
                        {
                            "@type": "type.googleapis.com/google.rpc.RetryInfo",
                            retryDelay: "14s",
                        },
                    ],
                },
            }),
        ).toBe(14_000);
        expect(
            getGeminiRetryDelay({
                error: {
                    details: [
                        {
                            "@type": "type.googleapis.com/google.rpc.RetryInfo",
                            retryDelay: "14.306944957s",
                        },
                    ],
                },
            }),
        ).toBe(14_307);
    });

    it("returns undefined for a per-day quota even when a delay is present", () => {
        expect(
            getGeminiRetryDelay({
                error: {
                    details: [
                        {
                            "@type": "type.googleapis.com/google.rpc.RetryInfo",
                            retryDelay: "14s",
                        },
                        {
                            "@type":
                                "type.googleapis.com/google.rpc.QuotaFailure",
                            violations: [
                                {
                                    quotaId:
                                        "GenerateRequestsPerDayPerProjectPerModel",
                                },
                            ],
                        },
                    ],
                },
            }),
        ).toBeUndefined();
    });

    it("returns undefined when the body has no retry instruction", () => {
        expect(getGeminiRetryDelay(null)).toBeUndefined();
        expect(getGeminiRetryDelay("14s")).toBeUndefined();
        expect(getGeminiRetryDelay({})).toBeUndefined();
        expect(
            getGeminiRetryDelay({ error: { details: "nope" } }),
        ).toBeUndefined();
        expect(
            getGeminiRetryDelay({
                error: {
                    details: [
                        {
                            "@type": "type.googleapis.com/google.rpc.RetryInfo",
                            retryDelay: 14,
                        },
                    ],
                },
            }),
        ).toBeUndefined();
        expect(
            getGeminiRetryDelay({
                error: {
                    details: [
                        {
                            "@type":
                                "type.googleapis.com/google.rpc.QuotaFailure",
                            violations: [{ quotaId: "PerMinute" }],
                        },
                    ],
                },
            }),
        ).toBeUndefined();
        expect(
            getGeminiRetryDelay({
                error: {
                    details: [
                        {
                            "@type": "type.googleapis.com/google.rpc.RetryInfo",
                            retryDelay: "1d",
                        },
                    ],
                },
            }),
        ).toBeUndefined();
        expect(
            getGeminiRetryDelay({
                error: {
                    details: [
                        null,
                        {
                            "@type":
                                "type.googleapis.com/google.rpc.QuotaFailure",
                            violations: "nope",
                        },
                    ],
                },
            }),
        ).toBeUndefined();
    });
});
