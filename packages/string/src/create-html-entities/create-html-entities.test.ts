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
