import { describe, expect, it } from "vitest";
import { unescapeHTML } from "./unescape-html.js";

describe("unescapeHTML", () => {
    it("reverses the five named escapes and numeric references", () => {
        expect(unescapeHTML("&amp;&lt;&gt;&quot;&#39;")).toBe("&<>\"'");
        expect(unescapeHTML("&#65;")).toBe("A");
        expect(unescapeHTML("&#x41;")).toBe("A");
        expect(unescapeHTML("&#X41;")).toBe("A");
        expect(unescapeHTML("&#00065;")).toBe("A");
        expect(unescapeHTML("")).toBe("");
    });

    it("leaves other named entities and invalid numbers unchanged", () => {
        expect(unescapeHTML("&nbsp;")).toBe("&nbsp;");
        expect(unescapeHTML("&AMP;")).toBe("&AMP;");
        expect(unescapeHTML("&#x;")).toBe("&#x;");
        expect(unescapeHTML("&#;")).toBe("&#;");
        expect(unescapeHTML("&#x110000;")).toBe("&#x110000;");
        expect(unescapeHTML("&#xD800;")).toBe("&#xD800;");
        expect(unescapeHTML("&amp")).toBe("&amp");
        expect(unescapeHTML("&amp;lt;")).toBe("&lt;");
    });

    it("does not throw for garbage and returns undefined for a non-string", () => {
        expect(unescapeHTML("&")).toBe("&");
        expect(unescapeHTML("&#999999999999;")).toBe("&#999999999999;");
        expect(unescapeHTML(1 as never)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(unescapeHTML(null as never)).toBeUndefined();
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
            expected: "e\u0301",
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
        expect(unescapeHTML(input)).toEqual(expected);
    });
});

describe("unescapeHTML numeric references", () => {
    it.each([
        { value: "&#12a;", scenario: "a decimal reference with a letter" },
        {
            value: "&#xZZ;",
            scenario: "a hexadecimal reference with a non-hex digit",
        },
        { value: "&#x;", scenario: "a hexadecimal reference with no digits" },
    ])("keeps $scenario as text", ({ value }) => {
        expect(unescapeHTML(value)).toBe(value);
    });
});
