import { describe, expect, it } from "vitest";
import { decodeBase64URL } from "./decode-base64-url.js";
import { encodeBase64URL } from "../encode-base64-url/encode-base64-url.js";
describe("decodeBase64URL", () => {
    it("round-trips", () => {
        expect(decodeBase64URL(encodeBase64URL("hi") ?? "")).toBe("hi");
        expect(decodeBase64URL("???")).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(decodeBase64URL(null as never)).toBeUndefined();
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
        expect(decodeBase64URL(input)).toEqual(expected);
    });
});

describe("decodeBase64URL shapes", () => {
    it.each([
        { value: "YQ", expected: "a", scenario: "one byte without padding" },
        { value: "YWI", expected: "ab", scenario: "two bytes without padding" },
        { value: "YWJj", expected: "abc", scenario: "a full block" },
        { value: "YQ==", expected: undefined, scenario: "padding characters" },
        {
            value: "a+b/",
            expected: undefined,
            scenario: "standard alphabet characters",
        },
        {
            value: "abcde",
            expected: undefined,
            scenario: "a length that leaves one digit",
        },
        {
            value: "YQ!!",
            expected: undefined,
            scenario: "characters outside the alphabet",
        },
        {
            value: "_w",
            expected: undefined,
            scenario: "bytes that are not valid UTF-8",
        },
    ])("decodes $scenario", ({ value, expected }) => {
        expect(decodeBase64URL(value)).toBe(expected);
    });
});

describe("decodeBase64URL unpadded input", () => {
    it("decodes input without padding", () => {
        expect(decodeBase64URL("YQ")).toBe("a");
    });
});
