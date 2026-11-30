import { describe, expect, it } from "vitest";
import { escapeHTMLEntities } from "./escape-html-entities.js";
import { unescapeHTMLEntities } from "../unescape-html-entities/unescape-html-entities.js";

describe("escapeHTMLEntities", () => {
    it("uses a named entity and round-trips", () => {
        expect(escapeHTMLEntities("<")).toBe("&lt;");
        expect(escapeHTMLEntities({ value: "'", level: "xml" })).toBe("&apos;");
        expect(unescapeHTMLEntities("&amp;")).toBe("&");
        expect(unescapeHTMLEntities("&#65;")).toBe("A");
        expect(() =>
            escapeHTMLEntities({ value: "a", level: "nope" as "xml" }),
        ).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(escapeHTMLEntities(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "👨&zwj;👩&zwj;👧",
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
        expect(escapeHTMLEntities(input)).toEqual(expected);
    });
});

describe("escapeHTMLEntities levels", () => {
    it("uses a decimal reference for a character the level has no name for", () => {
        expect(escapeHTMLEntities({ value: "'", level: "html4" })).toBe(
            "&#39;",
        );
    });
});

describe("escapeHTMLEntities named entities and invalid input", () => {
    it("replaces a non-ASCII letter with a named entity", () => {
        expect(escapeHTMLEntities("é")).toBe("&eacute;");
    });

    it("returns undefined for a number", () => {
        expect(escapeHTMLEntities(1 as never)).toBeUndefined();
    });
});
