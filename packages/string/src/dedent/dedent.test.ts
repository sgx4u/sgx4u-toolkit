import { describe, expect, it } from "vitest";
import { dedent } from "./dedent.js";
describe("dedent", () => {
    it("drops the common indent and the outer newlines", () => {
        expect(dedent("\n  a\n    b\n")).toBe("a\n  b");
        expect(dedent("  a\n  b")).toBe("a\nb");
        expect(dedent("\r\n\ta\r\n\tb\r\n")).toBe("a\r\nb");
        expect(dedent("\ta\n    b")).toBe("\ta\n    b");
        expect(dedent("")).toBe("");
        expect(dedent(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(dedent(null as never)).toBeUndefined();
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
        expect(dedent(input)).toEqual(expected);
    });
});
