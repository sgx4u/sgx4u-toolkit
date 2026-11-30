import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { decodeHex } from "./decode-hex.js";
import { encodeHex } from "../encode-hex/encode-hex.js";
describe("decodeHex", () => {
    it("round-trips", () => {
        expect(decodeHex("6869")).toBe("hi");
        expect(decodeHex("abc")).toBeUndefined();
        fc.assert(
            fc.property(fc.string({ maxLength: 20 }), (value) => {
                expect(decodeHex(encodeHex(value) ?? "")).toBe(value);
            }),
            { numRuns: 15, seed: 20_261_130 },
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(decodeHex(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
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
        expect(decodeHex(input)).toEqual(expected);
    });
});

describe("decodeHex shapes", () => {
    it.each([
        { value: "6162", expected: "ab", scenario: "valid hex" },
        { value: "616", expected: undefined, scenario: "an odd length" },
        {
            value: "zz",
            expected: undefined,
            scenario: "characters that are not hex",
        },
        {
            value: "ff",
            expected: undefined,
            scenario: "bytes that are not valid UTF-8",
        },
    ])("decodes $scenario", ({ value, expected }) => {
        expect(decodeHex(value)).toBe(expected);
    });
});

describe("decodeHex malformed and valid text", () => {
    it.each([
        {
            value: "zz",
            expected: undefined,
            scenario: "non-hexadecimal characters",
        },
        {
            value: "abc",
            expected: undefined,
            scenario: "an odd number of digits",
        },
        { value: "41", expected: "A", scenario: "one encoded character" },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(decodeHex(value)).toBe(expected);
    });
});
