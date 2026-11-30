import { describe, expect, it } from "vitest";
import { isMailtoURI } from "./is-mailto-uri.js";
describe("isMailtoURI", () => {
    it("requires an address", () => {
        expect(isMailtoURI("mailto:a@b.co")).toBe(true);
        expect(isMailtoURI("mailto:")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isMailtoURI(null as never)).toBe(false);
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
        expect(isMailtoURI(input)).toEqual(expected);
    });
});

describe("isMailtoURI query and encoding", () => {
    it("ignores a query after the address", () => {
        expect(isMailtoURI("mailto:a@b.com?subject=hi")).toBe(true);
    });

    it("rejects a malformed percent escape", () => {
        expect(isMailtoURI("mailto:%E0%A4%A@b.com")).toBe(false);
    });
});
