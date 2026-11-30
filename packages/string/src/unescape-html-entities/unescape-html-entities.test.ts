import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { isWellFormedString } from "../is-well-formed-string/is-well-formed-string.js";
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
        expect(unescapeHTMLEntities("&#x80;&#0;")).toBe("€\uFFFD");
        expect(unescapeHTMLEntities("no entities")).toBe("no entities");
        expect(unescapeHTMLEntities(null as never)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(unescapeHTMLEntities(null as never)).toBeUndefined();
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
        expect(unescapeHTMLEntities(input)).toEqual(expected);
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
            expected: "\ufffd",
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
            expected: "\ufffd",
            scenario: "a zero decimal reference",
        },
        {
            value: "&#1114112;",
            level: "html5",
            expected: "\ufffd",
            scenario: "a decimal reference past the last code point",
        },
        {
            value: "&#55296;",
            level: "html5",
            expected: "\ufffd",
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
            expected: "\ufffd",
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

describe("unescapeHTMLEntities legacy prefix before an unknown name with a semicolon", () => {
    it.each([
        {
            value: "&notit;",
            expected: "¬it;",
            scenario: "a legacy name inside a longer unknown name",
        },
        {
            value: "&ampx;",
            expected: "&x;",
            scenario: "amp followed by letters and a semicolon",
        },
        {
            value: "&copyx;y",
            expected: "©x;y",
            scenario: "copy followed by letters, a semicolon, and text",
        },
    ])(
        "decodes the legacy prefix of $scenario as browsers do",
        ({ value, expected }) => {
            expect(unescapeHTMLEntities({ value, level: "html5" })).toBe(
                expected,
            );
        },
    );

    it("leaves an unknown name with a semicolon and no legacy prefix in place", () => {
        expect(unescapeHTMLEntities({ value: "&bogus;", level: "html5" })).toBe(
            "&bogus;",
        );
    });
});

describe("unescapeHTMLEntities numeric references as browsers decode them", () => {
    it.each([
        { value: "&#0;", expected: "\ufffd", scenario: "zero" },
        { value: "&#x0", expected: "\ufffd", scenario: "hexadecimal zero" },
        { value: "&#00000;", expected: "\ufffd", scenario: "padded zero" },
        {
            value: "&#xD800;",
            expected: "\ufffd",
            scenario: "the first surrogate",
        },
        {
            value: "&#xDBFF;",
            expected: "\ufffd",
            scenario: "the last high surrogate",
        },
        {
            value: "&#xDC00;",
            expected: "\ufffd",
            scenario: "the first low surrogate",
        },
        {
            value: "&#57343;",
            expected: "\ufffd",
            scenario: "the last surrogate",
        },
        {
            value: "&#xD83D;&#xDE00;",
            expected: "\ufffd\ufffd",
            scenario: "a surrogate pair written as two references",
        },
        {
            value: "&#x110000;",
            expected: "\ufffd",
            scenario: "one past U+10FFFF",
        },
        {
            value: "&#99999999999999999999999;",
            expected: "\ufffd",
            scenario: "a decimal value past the safe integer range",
        },
        {
            value: "&#xFFFFFFFFFFFFFFFFFFFFFFFF",
            expected: "\ufffd",
            scenario: "a long hexadecimal value without a semicolon",
        },
        { value: "&#x10FFFF;", expected: "\u{10ffff}", scenario: "U+10FFFF" },
        {
            value: "&#x80;",
            expected: "\u20ac",
            scenario: "0x80 as the euro sign",
        },
        { value: "&#130;", expected: "\u201a", scenario: "0x82 in decimal" },
        { value: "&#x9F;", expected: "\u0178", scenario: "0x9F" },
        { value: "&#x81;", expected: "\u0081", scenario: "unmapped 0x81" },
        { value: "&#x8D;", expected: "\u008d", scenario: "unmapped 0x8D" },
        { value: "&#x8F;", expected: "\u008f", scenario: "unmapped 0x8F" },
        { value: "&#x90;", expected: "\u0090", scenario: "unmapped 0x90" },
        { value: "&#x9D;", expected: "\u009d", scenario: "unmapped 0x9D" },
        { value: "&#x7F;", expected: "\u007f", scenario: "DELETE, a control" },
        { value: "&#x1;", expected: "\u0001", scenario: "a C0 control" },
        { value: "&#x0D;", expected: "\r", scenario: "a carriage return" },
        {
            value: "&#xA0;",
            expected: "\u00a0",
            scenario: "0xA0, past the remap range",
        },
        { value: "&#xFDD0;", expected: "\ufdd0", scenario: "a noncharacter" },
        { value: "&#xFFFE;", expected: "\ufffe", scenario: "U+FFFE" },
        {
            value: "&#x10FFFE;",
            expected: "\u{10fffe}",
            scenario: "a supplementary noncharacter",
        },
    ])("decodes $scenario", ({ value, expected }) => {
        for (const level of ["xml", "html4", "html5"] as const) {
            expect(unescapeHTMLEntities({ value, level })).toBe(expected);
        }
    });

    it.each([
        [0x80, 0x20ac],
        [0x81, 0x81],
        [0x82, 0x201a],
        [0x83, 0x0192],
        [0x84, 0x201e],
        [0x85, 0x2026],
        [0x86, 0x2020],
        [0x87, 0x2021],
        [0x88, 0x02c6],
        [0x89, 0x2030],
        [0x8a, 0x0160],
        [0x8b, 0x2039],
        [0x8c, 0x0152],
        [0x8d, 0x8d],
        [0x8e, 0x017d],
        [0x8f, 0x8f],
        [0x90, 0x90],
        [0x91, 0x2018],
        [0x92, 0x2019],
        [0x93, 0x201c],
        [0x94, 0x201d],
        [0x95, 0x2022],
        [0x96, 0x2013],
        [0x97, 0x2014],
        [0x98, 0x02dc],
        [0x99, 0x2122],
        [0x9a, 0x0161],
        [0x9b, 0x203a],
        [0x9c, 0x0153],
        [0x9d, 0x9d],
        [0x9e, 0x017e],
        [0x9f, 0x0178],
    ])("remaps &#%i; through the Windows-1252 table", (codePoint, expected) => {
        const character = String.fromCodePoint(expected);
        expect(unescapeHTMLEntities(`&#${codePoint};`)).toBe(character);
        expect(unescapeHTMLEntities(`&#x${codePoint.toString(16)}`)).toBe(
            character,
        );
    });

    it("never produces a lone surrogate from well-formed input", () => {
        const reference = fc
            .tuple(
                fc.oneof(
                    fc.integer({ min: 0, max: 0x11_0010 }),
                    fc.integer({ min: 0xd7f0, max: 0xe010 }),
                    fc.integer({ min: 0x70, max: 0xb0 }),
                ),
                fc.boolean(),
                fc.boolean(),
            )
            .map(
                ([codePoint, hexadecimal, semicolon]) =>
                    `&#${hexadecimal ? `x${codePoint.toString(16)}` : String(codePoint)}${semicolon ? ";" : ""}`,
            );
        fc.assert(
            fc.property(
                fc.array(fc.oneof(reference, fc.string({ unit: "grapheme" }))),
                fc.constantFrom("xml", "html4", "html5"),
                (parts, level) => {
                    const decoded = unescapeHTMLEntities({
                        value: parts.join(""),
                        level,
                    });
                    expect(isWellFormedString(decoded as string)).toBe(true);
                },
            ),
            { numRuns: 1000, seed: 20_261_130 },
        );
    });
});
