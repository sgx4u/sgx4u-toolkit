import { assert, property, string as arbitraryString } from "fast-check";
import { describe, expect, it } from "vitest";
import { decodeHex } from "../decode-hex/decode-hex.js";
import { encodeHex } from "./encode-hex.js";

describe("encodeHex", () => {
    it("encodes a string", () => {
        expect(encodeHex("A")).toBe("41");
        expect(encodeHex(null)).toBeUndefined();
        expect(decodeHex("41")).toBe("A");
        expect(decodeHex("4")).toBeUndefined();
        expect(decodeHex("zz")).toBeUndefined();
    });

    it("round-trips strings of length 30 or less", () => {
        assert(
            property(arbitraryString({ maxLength: 30 }), (value) => {
                expect(decodeHex(encodeHex(value))).toBe(value);
            }),
            { numRuns: 20, seed: 20_261_130 },
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(encodeHex(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "f09f91a8e2808df09f91a9e2808df09f91a7",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "65cc81",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "d985d8b1d8add8a8d8a7",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "e4bda0e5a5bd",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(encodeHex(input)).toEqual(expected);
    });
});

describe("encodeHex single character", () => {
    it("encodes one ASCII character as two digits", () => {
        expect(encodeHex("A")).toBe("41");
    });
});
