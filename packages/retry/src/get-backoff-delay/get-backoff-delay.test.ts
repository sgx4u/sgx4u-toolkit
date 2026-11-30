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
            /array/,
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

    it("names the received value in the error", () => {
        expect(() => getBackoffDelay({ attempt: 0 })).toThrow(/received 0/);
        expect(() =>
            getBackoffDelay({ attempt: 2, jitter: "decorrelated" as never }),
        ).toThrow(/"decorrelated"/);
    });
});
