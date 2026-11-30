import { describe, expect, it } from "vitest";
import { pad } from "./pad.js";
describe("pad", () => {
    it("pads and leaves long strings unchanged", () => {
        expect(pad({ value: "a", maximumLength: 3 })).toBe(" a ");
        expect(pad({ value: "abcd", maximumLength: 3 })).toBe("abcd");
        expect(pad({ value: "a", maximumLength: 4, align: "start" })).toBe(
            "   a",
        );
        expect(
            pad({ value: "a", maximumLength: 4, align: "end", padString: "." }),
        ).toBe("a...");
        expect(
            pad({
                value: "a",
                maximumLength: 4,
                align: "center",
                padString: "xy",
            }),
        ).toBe("xayx");
        expect(
            pad({ value: 1 as unknown as string, maximumLength: 2 }),
        ).toBeUndefined();
        expect(() => pad({ value: "a", maximumLength: -1 })).toThrow(
            RangeError,
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(pad(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", maximumLength: 3 },
            expected: "   ",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", maximumLength: 3 },
            expected: " 👨\u200d👩\u200d👧 ",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", maximumLength: 3 },
            expected: " e\u0301 ",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", maximumLength: 3 },
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", maximumLength: 3 },
            expected: "你好 ",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(pad(input)).toEqual(expected);
    });
    it("throws when maximumLength is negative", () => {
        expect(() => pad({ value: "a", maximumLength: -1 })).toThrow(
            RangeError,
        );
    });
});
