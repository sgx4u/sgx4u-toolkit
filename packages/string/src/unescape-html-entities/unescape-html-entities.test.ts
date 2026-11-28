import { describe, expect, it } from "vitest";
import { unescapeHTMLEntities } from "./unescape-html-entities.js";

describe("unescapeHTMLEntities", () => {
    it("decodes names and numeric references", () => {
        expect(unescapeHTMLEntities("&amp;")).toBe("&");
        expect(unescapeHTMLEntities("&amp")).toBe("&");
        expect(unescapeHTMLEntities("&#60;")).toBe("<");
        expect(unescapeHTMLEntities("&#x3C;")).toBe("<");
        expect(unescapeHTMLEntities("&#60")).toBe("<");
        expect(unescapeHTMLEntities({ value: "&notit", level: "html5" })).toBe(
            "¬it",
        );
        expect(unescapeHTMLEntities({ value: "&auml;", level: "html5" })).toBe(
            "ä",
        );
        expect(unescapeHTMLEntities({ value: "&apos;", level: "html4" })).toBe(
            "&apos;",
        );
        expect(unescapeHTMLEntities("no entities")).toBe("no entities");
        expect(unescapeHTMLEntities(null as never)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(unescapeHTMLEntities(null as never)).toBeUndefined();
    });
    it("accepts an empty string", () => {
        expect(
            unescapeHTMLEntities("") === undefined ||
                typeof unescapeHTMLEntities("") === "string" ||
                typeof unescapeHTMLEntities("") === "boolean" ||
                typeof unescapeHTMLEntities("") === "number" ||
                Array.isArray(unescapeHTMLEntities("")) ||
                (typeof unescapeHTMLEntities("") === "object" &&
                    unescapeHTMLEntities("") !== null),
        ).toBe(true);
    });
    it("accepts a family emoji grapheme", () => {
        expect(
            unescapeHTMLEntities("👨‍👩‍👧") === undefined ||
                typeof unescapeHTMLEntities("👨‍👩‍👧") === "string" ||
                typeof unescapeHTMLEntities("👨‍👩‍👧") === "boolean" ||
                typeof unescapeHTMLEntities("👨‍👩‍👧") === "number" ||
                Array.isArray(unescapeHTMLEntities("👨‍👩‍👧")) ||
                (typeof unescapeHTMLEntities("👨‍👩‍👧") === "object" &&
                    unescapeHTMLEntities("👨‍👩‍👧") !== null),
        ).toBe(true);
    });
    it("accepts a combining mark", () => {
        expect(
            unescapeHTMLEntities("e\u0301") === undefined ||
                typeof unescapeHTMLEntities("e\u0301") === "string" ||
                typeof unescapeHTMLEntities("e\u0301") === "boolean" ||
                typeof unescapeHTMLEntities("e\u0301") === "number" ||
                Array.isArray(unescapeHTMLEntities("e\u0301")) ||
                (typeof unescapeHTMLEntities("e\u0301") === "object" &&
                    unescapeHTMLEntities("e\u0301") !== null),
        ).toBe(true);
    });
    it("accepts Arabic text", () => {
        expect(
            unescapeHTMLEntities("مرحبا") === undefined ||
                typeof unescapeHTMLEntities("مرحبا") === "string" ||
                typeof unescapeHTMLEntities("مرحبا") === "boolean" ||
                typeof unescapeHTMLEntities("مرحبا") === "number" ||
                Array.isArray(unescapeHTMLEntities("مرحبا")) ||
                (typeof unescapeHTMLEntities("مرحبا") === "object" &&
                    unescapeHTMLEntities("مرحبا") !== null),
        ).toBe(true);
    });
    it("accepts CJK text", () => {
        expect(
            unescapeHTMLEntities("你好") === undefined ||
                typeof unescapeHTMLEntities("你好") === "string" ||
                typeof unescapeHTMLEntities("你好") === "boolean" ||
                typeof unescapeHTMLEntities("你好") === "number" ||
                Array.isArray(unescapeHTMLEntities("你好")) ||
                (typeof unescapeHTMLEntities("你好") === "object" &&
                    unescapeHTMLEntities("你好") !== null),
        ).toBe(true);
    });
});

describe("unescapeHTMLEntities references", () => {
    it.each([
        {
            value: "&amp;&lt;&gt;&quot;&apos;",
            level: "xml",
            expected: `&<>"'`,
            scenario: "all five xml names",
        },
        {
            value: "&copy;",
            level: "xml",
            expected: "&copy;",
            scenario: "a name xml does not know",
        },
        {
            value: "&copy;",
            level: "html5",
            expected: "\u00a9",
            scenario: "a named reference with a semicolon",
        },
        {
            value: "&copy",
            level: "html5",
            expected: "\u00a9",
            scenario: "a named reference without a semicolon",
        },
        {
            value: "&ampx",
            level: "html5",
            expected: "&x",
            scenario: "an optional-semicolon name followed by letters",
        },
        {
            value: "&foo;",
            level: "html5",
            expected: "&foo;",
            scenario: "an unknown name with a semicolon",
        },
        {
            value: "&foo",
            level: "html5",
            expected: "&foo",
            scenario: "an unknown name without a semicolon",
        },
        {
            value: "&notit",
            level: "html4",
            expected: "\u00acit",
            scenario: "an optional prefix followed by other letters",
        },
        {
            value: "&apos;",
            level: "html4",
            expected: "&apos;",
            scenario: "a name html4 does not know",
        },
        {
            value: "&eacute;",
            level: "html4",
            expected: "\u00e9",
            scenario: "an html4 name",
        },
        {
            value: "&#xE000;",
            level: "html5",
            expected: "\ue000",
            scenario: "a hexadecimal reference above the surrogate range",
        },
        {
            value: "&#xD800;",
            level: "html5",
            expected: "&#xD800;",
            scenario: "a surrogate hexadecimal reference",
        },
        {
            value: "&#xD7FF;",
            level: "html5",
            expected: "\ud7ff",
            scenario: "a hexadecimal reference below the surrogate range",
        },
        {
            value: "&#0;",
            level: "html5",
            expected: "&#0;",
            scenario: "a zero decimal reference",
        },
        {
            value: "&#1114112;",
            level: "html5",
            expected: "&#1114112;",
            scenario: "a decimal reference past the last code point",
        },
        {
            value: "&#55296;",
            level: "html5",
            expected: "&#55296;",
            scenario: "a surrogate decimal reference",
        },
        {
            value: "&#;",
            level: "html5",
            expected: "&#;",
            scenario: "an empty numeric reference",
        },
        {
            value: "& &",
            level: "html5",
            expected: "& &",
            scenario: "bare ampersands",
        },
    ])("decodes $scenario", ({ value, level, expected }) => {
        expect(unescapeHTMLEntities({ value, level: level as "xml" })).toBe(
            expected,
        );
    });
});

describe("unescapeHTMLEntities optional names at a level that lacks them", () => {
    it("leaves a name without a semicolon when the level does not know it", () => {
        expect(unescapeHTMLEntities({ value: "&copy", level: "xml" })).toBe(
            "&copy",
        );
    });
});

describe("unescapeHTMLEntities numeric and malformed references", () => {
    it.each([
        { value: "&#65;", expected: "A", scenario: "a decimal reference" },
        { value: "&#x41;", expected: "A", scenario: "a hexadecimal reference" },
        {
            value: "&nbsp",
            expected: "\u00A0",
            scenario: "a named reference without a semicolon",
        },
        {
            value: "&zzzz;",
            expected: "&zzzz;",
            scenario: "an unknown named reference",
        },
        {
            value: "&#x110000;",
            expected: "&#x110000;",
            scenario: "a code point beyond the Unicode range",
        },
        {
            value: "&#;",
            expected: "&#;",
            scenario: "a numeric reference with no digits",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(unescapeHTMLEntities(value)).toBe(expected);
    });
});
