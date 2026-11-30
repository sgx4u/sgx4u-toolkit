import { describe, expect, it } from "vitest";
import { maskString } from "./mask-string.js";
describe("maskString", () => {
    it("masks the middle", () => {
        expect(
            maskString({
                value: "secret",
                unmaskedStartLength: 1,
                unmaskedEndLength: 1,
            }),
        ).toBe("s****t");
        expect(
            maskString({
                value: "ab",
                unmaskedStartLength: 1,
                unmaskedEndLength: 1,
            }),
        ).toBe("ab");
        expect(maskString("")).toBe("");
        expect(() => maskString({ value: "a", maskCharacter: "" })).toThrow(
            RangeError,
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(maskString(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: {
                value: "",
                unmaskedStartLength: 1,
                unmaskedEndLength: 1,
            },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: {
                value: "👨‍👩‍👧",
                unmaskedStartLength: 1,
                unmaskedEndLength: 1,
            },
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: {
                value: "e\u0301",
                unmaskedStartLength: 1,
                unmaskedEndLength: 1,
            },
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: {
                value: "مرحبا",
                unmaskedStartLength: 1,
                unmaskedEndLength: 1,
            },
            expected: "م***ا",
            scenario: "Arabic text",
        },
        {
            input: {
                value: "你好",
                unmaskedStartLength: 1,
                unmaskedEndLength: 1,
            },
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(maskString(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            maskString({
                value: "secret",
                unmaskedStartLength: 1,
                unmaskedEndLength: 1,
                unit: "nope" as never,
            }),
        ).toThrow(RangeError);
    });
});

describe("maskString mask character", () => {
    it("throws a RangeError for an empty mask character", () => {
        expect(() =>
            maskString({ value: "secret", maskCharacter: "" }),
        ).toThrow(RangeError);
    });

    it("uses the given mask character", () => {
        expect(
            maskString({
                value: "secret",
                maskCharacter: "#",
                unmaskedStartLength: 1,
            }),
        ).toBe("s#####");
    });
});
