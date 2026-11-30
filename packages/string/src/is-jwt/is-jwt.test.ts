import { describe, expect, it } from "vitest";
import { isJWT } from "./is-jwt.js";
describe("isJWT", () => {
    it("requires three parts", () => {
        expect(isJWT("eyJ.eyJ.sig")).toBe(true);
        expect(isJWT("a.b")).toBe(false);
        expect(isJWT(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isJWT(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: false,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(isJWT(input)).toEqual(expected);
    });
});

describe("isJWT characters", () => {
    it("rejects a part with a character outside base64url", () => {
        expect(isJWT("aaa.bbb.cc!")).toBe(false);
    });
});
