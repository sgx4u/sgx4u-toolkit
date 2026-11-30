import { describe, expect, it } from "vitest";
import { toPascalSnakeCase } from "./to-pascal-snake-case.js";

describe("toPascalSnakeCase", () => {
    it("converts separators and camel boundaries", () => {
        expect(toPascalSnakeCase("foo bar")).toBe("Foo_Bar");
        expect(toPascalSnakeCase("fooBar")).toBe("Foo_Bar");
        expect(toPascalSnakeCase("XMLHttpRequest")).toBe("Xml_Http_Request");
        expect(toPascalSnakeCase("")).toBe("");
        expect(toPascalSnakeCase(null as never)).toBeUndefined();
    });

    it("honors consecutive uppercase and merged digits", () => {
        expect(toPascalSnakeCase("userID")).toBe("User_Id");
        expect(
            toPascalSnakeCase({
                value: "userID",
                keepConsecutiveUppercase: true,
            }),
        ).toBe("User_ID");
        expect(
            toPascalSnakeCase({
                value: "V1.2",
                mergeAmbiguousCharacters: true,
            }),
        ).toBe("V12");
    });

    it("rejects a bad locale", () => {
        expect(() => toPascalSnakeCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() =>
            toPascalSnakeCase({ value: "a", locale: 1 as unknown as string }),
        ).toThrow(TypeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toPascalSnakeCase(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "E\u0301",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(toPascalSnakeCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toPascalSnakeCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() =>
            toPascalSnakeCase({ value: "a", locale: 1 as never }),
        ).toThrow(TypeError);
    });
});
