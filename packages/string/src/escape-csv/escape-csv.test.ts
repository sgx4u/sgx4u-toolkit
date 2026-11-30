import { describe, expect, it } from "vitest";
import { escapeCSV } from "./escape-csv.js";
describe("escapeCSV", () => {
    it("quotes when needed", () => {
        expect(escapeCSV("a,b")).toBe('"a,b"');
        expect(escapeCSV('say "hi"')).toBe('"say ""hi"""');
        expect(escapeCSV("plain")).toBe("plain");
        expect(escapeCSV(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(escapeCSV(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(escapeCSV(input)).toEqual(expected);
    });
});

describe("escapeCSV delimiter validation", () => {
    it("throws a RangeError for an empty delimiter", () => {
        expect(() => escapeCSV({ value: "a", delimiter: "" })).toThrow(
            RangeError,
        );
    });
});
