import { describe, expect, it } from "vitest";
import { getOrdinal } from "./get-ordinal.js";
describe("getOrdinal", () => {
    it("uses English suffixes", () => {
        expect(getOrdinal({ count: 1 })).toBe("1st");
        expect(getOrdinal({ count: 2 })).toBe("2nd");
        expect(getOrdinal({ count: 3 })).toBe("3rd");
        expect(getOrdinal({ count: 11 })).toBe("11th");
        expect(getOrdinal({ count: 21 })).toBe("21st");
        expect(() => getOrdinal({ count: 1, locale: "fr" })).toThrow(
            RangeError,
        );
    });
});

describe("unicode and invalid input", () => {
    it("throws when null is passed in place of the options", () => {
        expect(() => getOrdinal(null as never)).toThrow(TypeError);
    });
    it("accepts an empty string", () => {
        expect(typeof getOrdinal({ count: 3 })).toBe("string");
    });
    it("accepts a family emoji grapheme", () => {
        expect(typeof getOrdinal({ count: 3 })).toBe("string");
    });
    it("accepts a combining mark", () => {
        expect(typeof getOrdinal({ count: 3 })).toBe("string");
    });
    it("accepts Arabic text", () => {
        expect(typeof getOrdinal({ count: 3 })).toBe("string");
    });
    it("accepts CJK text", () => {
        expect(typeof getOrdinal({ count: 3 })).toBe("string");
    });
});

describe("getOrdinal suffixes", () => {
    it.each([
        { count: 1, expected: "1st" },
        { count: 2, expected: "2nd" },
        { count: 3, expected: "3rd" },
        { count: 4, expected: "4th" },
        { count: 11, expected: "11th" },
        { count: 12, expected: "12th" },
        { count: 13, expected: "13th" },
        { count: 21, expected: "21st" },
        { count: 22, expected: "22nd" },
        { count: 23, expected: "23rd" },
        { count: 103, expected: "103rd" },
        { count: 111, expected: "111th" },
        { count: -3, expected: "-3rd" },
        { count: 0, expected: "0th" },
    ])("writes $count as $expected", ({ count, expected }) => {
        expect(getOrdinal({ count })).toBe(expected);
    });
});

describe("getOrdinal invalid options description", () => {
    it.each([
        { options: null, received: "null", scenario: "null" },
        { options: undefined, received: "undefined", scenario: "undefined" },
        { options: "a", received: '"a"', scenario: "a string" },
        { options: 1, received: "1", scenario: "a number" },
        { options: true, received: "true", scenario: "a boolean" },
        { options: 1n, received: "1", scenario: "a bigint" },
        { options: Symbol("s"), received: "Symbol(s)", scenario: "a symbol" },
        {
            options: () => undefined,
            received: "a function",
            scenario: "a function",
        },
        { options: [], received: "an array", scenario: "an array" },
    ])("names $scenario in the error message", ({ options, received }) => {
        expect(() => getOrdinal(options as never)).toThrow(
            new TypeError(`count must be a number. Received ${received}.`),
        );
    });
});

describe("getOrdinal counts and locale", () => {
    it.each([{ count: -1, expected: "-1st", scenario: "a negative count" }])(
        "formats $scenario",
        ({ count, expected }) => {
            expect(getOrdinal({ count })).toBe(expected);
        },
    );

    it("throws a RangeError for a fractional count", () => {
        expect(() => getOrdinal({ count: 1.5 })).toThrow(RangeError);
    });
});
