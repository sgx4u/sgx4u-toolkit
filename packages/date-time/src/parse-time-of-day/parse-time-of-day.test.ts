import { describe, expect, it } from "vitest";
import { parseTimeOfDay } from "../index.js";

describe("parseTimeOfDay", () => {
    it("parses 24-hour and 12-hour text and rejects 24:00", () => {
        expect(parseTimeOfDay("09:30")).toEqual({
            hour: 9,
            minute: 30,
            second: 0,
            millisecond: 0,
        });
        expect(parseTimeOfDay("21:30:15.250")).toEqual({
            hour: 21,
            minute: 30,
            second: 15,
            millisecond: 250,
        });
        expect(parseTimeOfDay("9:30 pm")).toEqual({
            hour: 21,
            minute: 30,
            second: 0,
            millisecond: 0,
        });
        expect(parseTimeOfDay("12:00 a.m.")).toEqual({
            hour: 0,
            minute: 0,
            second: 0,
            millisecond: 0,
        });
        expect(parseTimeOfDay("24:00")).toBeUndefined();
        expect(parseTimeOfDay("nope")).toBeUndefined();
        expect(() => parseTimeOfDay(9 as unknown as string)).toThrow(TypeError);
    });
});

describe("parseTimeOfDay range checks and twelve-hour clock", () => {
    it.each([
        { scenario: "sixty minutes", value: "10:60" },
        { scenario: "sixty seconds", value: "10:30:60" },
        { scenario: "hour zero with a period", value: "0:30 am" },
        { scenario: "hour thirteen with a period", value: "13:00 pm" },
        { scenario: "hour twenty-four on the clock", value: "24:00" },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(parseTimeOfDay(value)).toBeUndefined();
    });

    it.each([
        { scenario: "morning hour", value: "9:05 am", hour: 9 },
        { scenario: "twelve in the morning", value: "12:05 am", hour: 0 },
        { scenario: "afternoon hour", value: "3:05 pm", hour: 15 },
        { scenario: "twelve in the afternoon", value: "12:05 pm", hour: 12 },
    ])("reads the $scenario", ({ value, hour }) => {
        expect(parseTimeOfDay(value)).toEqual({
            hour,
            minute: 5,
            second: 0,
            millisecond: 0,
        });
    });
});

describe("parseTimeOfDay error message for the received value", () => {
    const dateWithBrokenClock = {
        [Symbol.toStringTag]: "Date",
        getTime(): number {
            throw new Error("broken clock");
        },
    };

    it.each([
        { scenario: "a number", value: 5, received: "5" },
        { scenario: "NaN", value: Number.NaN, received: "NaN" },
        {
            scenario: "positive infinity",
            value: Number.POSITIVE_INFINITY,
            received: "Infinity",
        },
        {
            scenario: "negative infinity",
            value: Number.NEGATIVE_INFINITY,
            received: "-Infinity",
        },
        { scenario: "a bigint", value: 10n, received: "10n" },
        { scenario: "a boolean", value: true, received: "true" },
        { scenario: "null", value: null, received: "null" },
        { scenario: "undefined", value: undefined, received: "undefined" },
        {
            scenario: "a symbol",
            value: Symbol("label"),
            received: "Symbol(label)",
        },
        {
            scenario: "a function",
            value: () => 1,
            received: "a function named value",
        },
        { scenario: "a valid date", value: new Date(0), received: "a Date" },
        {
            scenario: "an invalid date",
            value: new Date(Number.NaN),
            received: "Invalid Date",
        },
        {
            scenario: "a date whose clock cannot be read",
            value: dateWithBrokenClock,
            received: "Invalid Date",
        },
        { scenario: "a plain object", value: {}, received: "an object" },
        { scenario: "an array", value: [], received: "an array of length 0" },
    ])("names $scenario in the message", ({ value, received }) => {
        expect(() => parseTimeOfDay(value as never)).toThrow(
            `parseTimeOfDay: expected "value" to be a string, but received ${received}.`,
        );
    });
});
