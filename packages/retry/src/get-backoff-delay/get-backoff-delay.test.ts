import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { getBackoffDelay } from "../index.js";

describe("getBackoffDelay", () => {
    it("returns 0 before the first attempt", () => {
        expect(getBackoffDelay({ attempt: 1, jitter: "none" })).toBe(0);
        expect(
            getBackoffDelay({
                attempt: 1,
                jitter: "full",
                random: () => 1,
            }),
        ).toBe(0);
        expect(
            getBackoffDelay({
                attempt: 1,
                jitter: "equal",
                random: () => 1,
            }),
        ).toBe(0);
    });

    it("grows by the factor until maximumDelay without jitter", () => {
        expect(
            getBackoffDelay({
                attempt: 2,
                minimumDelay: 100,
                maximumDelay: 1_000,
                factor: 2,
                jitter: "none",
            }),
        ).toBe(100);
        expect(
            getBackoffDelay({
                attempt: 3,
                minimumDelay: 100,
                maximumDelay: 1_000,
                factor: 2,
                jitter: "none",
            }),
        ).toBe(200);
        expect(
            getBackoffDelay({
                attempt: 4,
                minimumDelay: 100,
                maximumDelay: 1_000,
                factor: 2,
                jitter: "none",
            }),
        ).toBe(400);
        expect(
            getBackoffDelay({
                attempt: 20,
                minimumDelay: 100,
                maximumDelay: 1_000,
                factor: 2,
                jitter: "none",
            }),
        ).toBe(1_000);
    });

    it("uses the package defaults when options are omitted", () => {
        expect(getBackoffDelay({ attempt: 2, jitter: "none" })).toBe(500);
        expect(getBackoffDelay({ attempt: 3, jitter: "none" })).toBe(1_000);
        expect(getBackoffDelay({ attempt: 4, jitter: "none" })).toBe(2_000);
    });

    it("applies full jitter inside the capped delay", () => {
        expect(
            getBackoffDelay({
                attempt: 3,
                minimumDelay: 100,
                maximumDelay: 1_000,
                factor: 2,
                jitter: "full",
                random: () => 0,
            }),
        ).toBe(0);
        expect(
            getBackoffDelay({
                attempt: 3,
                minimumDelay: 100,
                maximumDelay: 1_000,
                factor: 2,
                jitter: "full",
                random: () => 1,
            }),
        ).toBe(200);
        expect(
            getBackoffDelay({
                attempt: 3,
                minimumDelay: 100,
                maximumDelay: 1_000,
                factor: 2,
                jitter: "full",
                random: () => 0.25,
            }),
        ).toBe(50);
    });

    it("keeps half of the delay for equal jitter", () => {
        expect(
            getBackoffDelay({
                attempt: 3,
                minimumDelay: 100,
                maximumDelay: 1_000,
                factor: 2,
                jitter: "equal",
                random: () => 0,
            }),
        ).toBe(100);
        expect(
            getBackoffDelay({
                attempt: 3,
                minimumDelay: 100,
                maximumDelay: 1_000,
                factor: 2,
                jitter: "equal",
                random: () => 1,
            }),
        ).toBe(200);
    });

    it("clamps a random value that falls outside 0 to 1", () => {
        expect(
            getBackoffDelay({
                attempt: 2,
                minimumDelay: 80,
                jitter: "full",
                random: () => -4,
            }),
        ).toBe(0);
        expect(
            getBackoffDelay({
                attempt: 2,
                minimumDelay: 80,
                jitter: "full",
                random: () => 3,
            }),
        ).toBe(80);
    });

    it("caps an overflowing product at maximumDelay", () => {
        expect(
            getBackoffDelay({
                attempt: 400,
                minimumDelay: 10,
                maximumDelay: 25,
                factor: 10,
                jitter: "none",
            }),
        ).toBe(25);
    });

    it("does not modify the options object", () => {
        const options = {
            attempt: 2,
            minimumDelay: 10,
            jitter: "none" as const,
        };
        getBackoffDelay(options);
        expect(options).toEqual({
            attempt: 2,
            minimumDelay: 10,
            jitter: "none",
        });
    });

    it("throws a TypeError when options is not a plain object", () => {
        expect(() => getBackoffDelay(null as never)).toThrow(TypeError);
        expect(() => getBackoffDelay("2" as never)).toThrow(TypeError);
        expect(() => getBackoffDelay([2] as never)).toThrow(
            "`options` must be an object; received",
        );
    });

    it.each([
        { options: 1n, received: "1n", scenario: "a bigint" },
        {
            options: () => undefined,
            received: "[object Function]",
            scenario: "a function",
        },
        { options: [2], received: "[object Array]", scenario: "an array" },
    ])(
        "names $scenario as the received options value",
        ({ options, received }) => {
            expect(() => getBackoffDelay(options as never)).toThrow(
                new TypeError(
                    `\`options\` must be an object; received ${received}.`,
                ),
            );
        },
    );

    it.each([
        { attempt: 1n, received: "1n", scenario: "a bigint" },
        {
            attempt: () => undefined,
            received: "[object Function]",
            scenario: "a function",
        },
        { attempt: [], received: "[object Array]", scenario: "an array" },
        {
            attempt: {},
            received: "[object Object]",
            scenario: "a plain object",
        },
        {
            attempt: new Date("2026-01-15T00:00:00.000Z"),
            received: "[object Date]",
            scenario: "a Date",
        },
        { attempt: new Map(), received: "[object Map]", scenario: "a Map" },
    ])(
        "names $scenario as the received attempt value",
        ({ attempt, received }) => {
            expect(() =>
                getBackoffDelay({ attempt: attempt as never }),
            ).toThrow(
                new TypeError(
                    `\`attempt\` must be a finite integer greater than or equal to 1; received ${received}.`,
                ),
            );
        },
    );

    it("throws when attempt is not a positive integer", () => {
        expect(() => getBackoffDelay({ attempt: 0 })).toThrow(RangeError);
        expect(() => getBackoffDelay({ attempt: 1.5 })).toThrow(RangeError);
        expect(() => getBackoffDelay({ attempt: -1 })).toThrow(RangeError);
        expect(() => getBackoffDelay({ attempt: Number.NaN })).toThrow(
            RangeError,
        );
        expect(() => getBackoffDelay({ attempt: "2" as never })).toThrow(
            TypeError,
        );
    });

    it("throws when a delay option is out of range", () => {
        expect(() =>
            getBackoffDelay({
                attempt: 2,
                minimumDelay: 600,
                maximumDelay: 500,
            }),
        ).toThrow(
            "`minimumDelay` must be less than or equal to `maximumDelay` (500); received 600.",
        );
        expect(() =>
            getBackoffDelay({ attempt: 2, minimumDelay: 40_000 }),
        ).toThrow(RangeError);
        expect(
            getBackoffDelay({
                attempt: 2,
                minimumDelay: 500,
                maximumDelay: 500,
                jitter: "none",
            }),
        ).toBe(500);
        expect(() =>
            getBackoffDelay({ attempt: 2, minimumDelay: -1, jitter: "none" }),
        ).toThrow(RangeError);
        expect(() =>
            getBackoffDelay({ attempt: 2, maximumDelay: Number.NaN }),
        ).toThrow(RangeError);
        expect(() => getBackoffDelay({ attempt: 2, factor: 0 })).toThrow(
            RangeError,
        );
        expect(() => getBackoffDelay({ attempt: 2, factor: -2 })).toThrow(
            RangeError,
        );
        expect(() =>
            getBackoffDelay({ attempt: 2, minimumDelay: "10" as never }),
        ).toThrow(TypeError);
    });

    it("throws when jitter or random is unusable", () => {
        expect(() =>
            getBackoffDelay({ attempt: 2, jitter: "decorrelated" as never }),
        ).toThrow(TypeError);
        expect(() =>
            getBackoffDelay({ attempt: 2, random: "random" as never }),
        ).toThrow(TypeError);
        expect(() =>
            getBackoffDelay({
                attempt: 2,
                jitter: "full",
                random: () => Number.NaN,
            }),
        ).toThrow(RangeError);
        expect(() => getBackoffDelay(null as never)).toThrow(TypeError);
        expect(() => getBackoffDelay(Symbol("attempt") as never)).toThrow(
            /Symbol/,
        );
        expect(() => getBackoffDelay({ attempt: [] as never })).toThrow(
            /\[object Array\]/,
        );
        expect(() =>
            getBackoffDelay({ attempt: 2, minimumDelay: {} as never }),
        ).toThrow(/Object/);
        expect(() =>
            getBackoffDelay({
                attempt: 2,
                factor: 1n as never,
            }),
        ).toThrow(/1n/);
    });

    it("stays inside 0 and maximumDelay for every jitter", () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 1, max: 12 }),
                fc.integer({ min: 0, max: 400 }),
                fc.integer({ min: 0, max: 400 }),
                fc.double({ min: 0.25, max: 3, noNaN: true }),
                fc.constantFrom("full", "equal", "none"),
                fc.double({ min: 0, max: 1, noNaN: true }),
                (
                    attempt,
                    minimumDelay,
                    maximumDelay,
                    factor,
                    jitter,
                    randomUnit,
                ) => {
                    const delay = getBackoffDelay({
                        attempt,
                        minimumDelay: Math.min(minimumDelay, maximumDelay),
                        maximumDelay,
                        factor,
                        jitter,
                        random: () => randomUnit,
                    });
                    return delay >= 0 && delay <= maximumDelay;
                },
            ),
            { numRuns: 40, seed: 20_261_130 },
        );
    });

    it("is non-decreasing without jitter until the cap", () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 200 }),
                fc.integer({ min: 0, max: 200 }),
                fc.double({ min: 1, max: 3, noNaN: true }),
                (minimumDelay, maximumExtra, factor) => {
                    const maximumDelay = minimumDelay + maximumExtra;
                    let previous = 0;
                    for (let attempt = 1; attempt <= 8; attempt += 1) {
                        const delay = getBackoffDelay({
                            attempt,
                            minimumDelay,
                            maximumDelay,
                            factor,
                            jitter: "none",
                        });
                        if (delay < previous) return false;
                        previous = delay;
                    }
                    return previous <= maximumDelay;
                },
            ),
            { numRuns: 30, seed: 20_261_130 },
        );
    });

    it("names the received value in the error", () => {
        expect(() => getBackoffDelay({ attempt: 0 })).toThrow(/received 0/);
        expect(() =>
            getBackoffDelay({ attempt: 2, jitter: "decorrelated" as never }),
        ).toThrow(/"decorrelated"/);
    });
});
