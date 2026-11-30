import { describe, expect, it } from "vitest";
import { createHTMLEntities } from "./create-html-entities.js";

describe("createHTMLEntities", () => {
    it("binds the level", () => {
        const html = createHTMLEntities({ level: "xml" });
        expect(html.escapeHTMLEntities("'")).toBe("&apos;");
        expect(() => createHTMLEntities({ nope: true } as never)).toThrow(
            RangeError,
        );
    });
});

describe("createHTMLEntities config validation", () => {
    it.each([
        { config: null, scenario: "null" },
        { config: [], scenario: "an array" },
        { config: "xml", scenario: "a string" },
    ])("throws a TypeError when config is $scenario", ({ config }) => {
        expect(() => createHTMLEntities(config as never)).toThrow(TypeError);
    });
});

describe("createHTMLEntities configured level", () => {
    const html = createHTMLEntities({ level: "html4" });

    it("escapes using the configured level", () => {
        expect(html.escapeHTMLEntities("<")).toBe("&lt;");
    });

    it("lets a call override the configured level", () => {
        expect(html.escapeHTMLEntities({ value: "<", level: "xml" })).toBe(
            "&lt;",
        );
    });

    it("unescapes using the configured level", () => {
        expect(html.unescapeHTMLEntities("&amp;")).toBe("&");
        expect(html.unescapeHTMLEntities("&#x80;&#xD800;")).toBe("€\uFFFD");
    });

    it("throws a RangeError for an unknown level", () => {
        expect(() => createHTMLEntities({ level: "svg" as never })).toThrow(
            RangeError,
        );
    });
});
