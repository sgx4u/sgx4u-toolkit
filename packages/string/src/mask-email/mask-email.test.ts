import { describe, expect, it } from "vitest";
import { maskEmail } from "./mask-email.js";
describe("maskEmail", () => {
    it("masks the local part", () => {
        expect(maskEmail("jane@example.com")).toBe("j***@example.com");
        expect(maskEmail("no-at")).toBeUndefined();
        expect(maskEmail(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(maskEmail(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: undefined,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: undefined,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: undefined,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: undefined,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: undefined,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(maskEmail(input)).toEqual(expected);
    });
});

describe("maskEmail options", () => {
    it("throws a RangeError for an empty mask character", () => {
        expect(() =>
            maskEmail({ value: "jane@example.com", maskCharacter: "" }),
        ).toThrow(RangeError);
    });

    it("keeps a local part that is not longer than the visible length", () => {
        expect(
            maskEmail({ value: "jo@example.com", unmaskedLocalLength: 2 }),
        ).toBe("jo@example.com");
    });

    it("masks the domain but keeps its dots when asked", () => {
        expect(
            maskEmail({ value: "jane@example.com", unmaskedDomain: false }),
        ).toBe("j***@*******.***");
    });
});
