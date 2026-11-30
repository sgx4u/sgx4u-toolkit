import { describe, expect, it } from "vitest";
import { toUTF8Bytes } from "./to-utf8-bytes.js";
describe("toUTF8Bytes", () => {
    it("encodes a string", () => {
        expect(toUTF8Bytes("hi")).toEqual(new Uint8Array([104, 105]));
        expect(toUTF8Bytes(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toUTF8Bytes(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: new Uint8Array([]),
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: new Uint8Array([
                240, 159, 145, 168, 226, 128, 141, 240, 159, 145, 169, 226, 128,
                141, 240, 159, 145, 167,
            ]),
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: new Uint8Array([101, 204, 129]),
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: new Uint8Array([
                217, 133, 216, 177, 216, 173, 216, 168, 216, 167,
            ]),
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: new Uint8Array([228, 189, 160, 229, 165, 189]),
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(toUTF8Bytes(input)).toEqual(expected);
    });
});
