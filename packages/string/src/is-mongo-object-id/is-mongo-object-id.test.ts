import { describe, expect, it } from "vitest";
import { isMongoObjectId } from "./is-mongo-object-id.js";
describe("isMongoObjectId", () => {
    it("requires 24 hex characters", () => {
        expect(isMongoObjectId("507f1f77bcf86cd799439011")).toBe(true);
        expect(isMongoObjectId("abc")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isMongoObjectId(null as never)).toBe(false);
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
        expect(isMongoObjectId(input)).toEqual(expected);
    });
});
