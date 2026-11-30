import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { getRateLimitReset } from "../rate-limit-headers.js";

const now = Date.parse("2026-11-26T22:00:00.000Z");

describe("getRateLimitReset", () => {
    it("reads OpenAI and Groq Go-style durations and keeps the longest", () => {
        const headers = new Headers({
            "x-ratelimit-reset-requests": "1s",
            "x-ratelimit-reset-tokens": "6m0s",
            "x-ratelimit-reset-project-tokens": "2m59.56s",
        });
        expect(getRateLimitReset(headers, { now })).toEqual({
            delay: 360_000,
            source: "x-ratelimit-reset-tokens",
        });
    });

    it("reads Anthropic RFC 3339 reset times", () => {
        const headers = new Headers({
            "anthropic-ratelimit-requests-reset": "2026-11-26T22:00:02.000Z",
            "anthropic-ratelimit-tokens-reset": "not-a-date",
            "anthropic-ratelimit-input-tokens-reset":
                "2026-11-26T22:00:01.000Z",
            "anthropic-ratelimit-output-tokens-reset":
                "2026-11-26T21:00:00.000Z",
        });
        expect(getRateLimitReset(headers, { now })).toEqual({
            delay: 2_000,
            source: "anthropic-ratelimit-requests-reset",
        });
    });

    it("reads GitHub epoch reset only when remaining is 0", () => {
        const reset = String(Math.floor(now / 1_000) + 8);
        expect(
            getRateLimitReset(
                new Headers({
                    "x-ratelimit-remaining": "0",
                    "x-ratelimit-reset": reset,
                }),
                { now },
            ),
        ).toEqual({ delay: 8_000, source: "x-ratelimit-reset" });
        expect(
            getRateLimitReset(
                new Headers({
                    "x-ratelimit-remaining": "4",
                    "x-ratelimit-reset": reset,
                }),
                { now },
            ),
        ).toBeUndefined();
    });

    it("waits 60 seconds for a GitHub 403 or 429 with neither header", () => {
        const response = new Response(null, {
            status: 403,
            headers: { "x-github-request-id": "example" },
        });
        expect(getRateLimitReset(response, { now })).toEqual({
            delay: 60_000,
            source: "github-minimum-wait",
        });
        expect(
            getRateLimitReset(
                new Response(null, {
                    status: 429,
                    headers: { "x-ratelimit-resource": "core" },
                }),
                { now },
            )?.delay,
        ).toBe(60_000);
    });

    it("prefers Retry-After over the GitHub minute floor", () => {
        const response = new Response(null, {
            status: 429,
            headers: {
                "retry-after": "2",
                "x-github-media-type": "example",
            },
        });
        expect(getRateLimitReset(response, { now })).toEqual({
            delay: 2_000,
            source: "retry-after",
        });
    });

    it("reads IETF RateLimit parameters when the available count is 0", () => {
        expect(
            getRateLimitReset(
                new Headers({
                    ratelimit: '"default";a=50;w=30',
                }),
                { now },
            ),
        ).toBeUndefined();
        expect(
            getRateLimitReset(
                new Headers({
                    ratelimit: '"default";a=0;w=30, "photos";a=0;w=10',
                }),
                { now },
            ),
        ).toEqual({ delay: 30_000, source: "RateLimit" });
        expect(
            getRateLimitReset(
                new Headers({
                    ratelimit: "100;r=0;t=12",
                }),
                { now },
            ),
        ).toEqual({ delay: 12_000, source: "RateLimit" });
        expect(
            getRateLimitReset(
                new Headers({
                    "ratelimit-policy": '"default";q=100;w=30;a=0',
                }),
                { now },
            ),
        ).toEqual({ delay: 30_000, source: "RateLimit-Policy" });
    });

    it("returns undefined for an unrecognized source", () => {
        expect(getRateLimitReset(new Headers(), { now })).toBeUndefined();
        expect(
            getRateLimitReset(new Response(null, { status: 403 }), { now }),
        ).toBeUndefined();
        expect(getRateLimitReset("headers" as never, { now })).toBeUndefined();
        expect(
            getRateLimitReset(
                new Headers({ "x-ratelimit-reset-requests": "tomorrow" }),
                { now },
            ),
        ).toBeUndefined();
    });

    it("never returns a negative delay for a past reset", () => {
        expect(
            getRateLimitReset(
                new Headers({
                    "x-ratelimit-remaining": "0",
                    "x-ratelimit-reset": "1",
                }),
                { now },
            ),
        ).toEqual({ delay: 0, source: "x-ratelimit-reset" });
    });

    it("reads the other recognized header shapes", () => {
        expect(
            getRateLimitReset(new Headers({ "retry-after-ms": "250" }), {
                now,
            }),
        ).toEqual({ delay: 250, source: "retry-after-ms" });
        expect(
            getRateLimitReset(
                new Headers({ ratelimit: '"default";a=0;w=1.5' }),
                { now },
            ),
        ).toEqual({ delay: 1_500, source: "RateLimit" });
        expect(
            getRateLimitReset(
                new Headers({ ratelimit: '"default";a=0;w=10;t=40' }),
                { now },
            ),
        ).toEqual({ delay: 40_000, source: "RateLimit" });
        expect(
            getRateLimitReset(
                new Headers({ ratelimit: "default;a=0; extra; w=5" }),
                { now },
            ),
        ).toEqual({ delay: 5_000, source: "RateLimit" });
        expect(
            getRateLimitReset(
                new Headers({ ratelimit: '"default";a=0;w=-3' }),
                { now },
            ),
        ).toBeUndefined();
        expect(
            getRateLimitReset(new Headers({ ratelimit: '"unterminated' }), {
                now,
            }),
        ).toBeUndefined();
        expect(
            getRateLimitReset(new Headers({ ratelimit: "@" }), { now }),
        ).toBeUndefined();
        expect(
            getRateLimitReset(
                new Headers({ ratelimit: '"default";a="0";w=5' }),
                { now },
            ),
        ).toBeUndefined();
        expect(
            getRateLimitReset(new Headers({ ratelimit: '"na\\"me";a=0;w=7' }), {
                now,
            }),
        ).toEqual({ delay: 7_000, source: "RateLimit" });
        expect(
            getRateLimitReset(
                new Headers({ ratelimit: '"default";a=0;unit=s;w=4' }),
                { now },
            ),
        ).toEqual({ delay: 4_000, source: "RateLimit" });
        expect(
            getRateLimitReset(
                new Headers({ "x-ratelimit-reset-requests": "1d" }),
                { now },
            ),
        ).toBeUndefined();
        expect(
            getRateLimitReset(
                new Headers({
                    "x-ratelimit-remaining": "0",
                    "x-ratelimit-reset": "later",
                }),
                { now },
            ),
        ).toBeUndefined();
        expect(
            getRateLimitReset(
                new Response(null, {
                    status: 200,
                    headers: { "x-ratelimit-limit": "100" },
                }),
                { now },
            ),
        ).toBeUndefined();
        expect(
            getRateLimitReset(
                new Response(null, {
                    status: 429,
                    headers: { "x-ratelimit-used": "100" },
                }),
                { now },
            )?.source,
        ).toBe("github-minimum-wait");
    });

    it("parses a Go-style duration to the exact milliseconds", () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 20 }),
                fc.integer({ min: 0, max: 59 }),
                fc.integer({ min: 0, max: 59 }),
                fc.integer({ min: 0, max: 999 }),
                (hours, minutes, seconds, milliseconds) => {
                    const text = `${hours}h${minutes}m${seconds}s${milliseconds}ms`;
                    const expected =
                        hours * 3_600_000 +
                        minutes * 60_000 +
                        seconds * 1_000 +
                        milliseconds;
                    const reset = getRateLimitReset(
                        new Headers({
                            "x-ratelimit-reset-requests": text,
                        }),
                        { now: 0 },
                    );
                    return reset?.delay === expected;
                },
            ),
            { numRuns: 40, seed: 20_261_130 },
        );
    });

    it("never returns a negative delay or NaN", () => {
        fc.assert(
            fc.property(
                fc.string({ maxLength: 32 }),
                fc.integer({ min: 0, max: 2_000_000_000_000 }),
                (text, now) => {
                    const reset = getRateLimitReset(
                        new Headers({
                            "x-ratelimit-reset-requests": text,
                            "retry-after": text,
                            ratelimit: text,
                        }),
                        { now },
                    );
                    return (
                        reset === undefined ||
                        (reset.delay >= 0 && !Number.isNaN(reset.delay))
                    );
                },
            ),
            { numRuns: 30, seed: 20_261_130 },
        );
    });

    it("throws when now is not finite", () => {
        expect(() =>
            getRateLimitReset(new Headers(), { now: Number.NaN }),
        ).toThrow(RangeError);
        expect(() =>
            getRateLimitReset(new Headers(), { now: "0" as never }),
        ).toThrow(TypeError);
    });
});
