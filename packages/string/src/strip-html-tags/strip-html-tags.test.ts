import { describe, expect, it } from "vitest";
import { stripHTMLTags } from "./strip-html-tags.js";
describe("stripHTMLTags", () => {
    it("removes tags and can keep an allowed tag", () => {
        expect(stripHTMLTags("<b>hi</b>")).toBe("hi");
        expect(stripHTMLTags({ value: "<b>hi</b>", allowedTags: ["b"] })).toBe(
            "<b>hi</b>",
        );
        expect(stripHTMLTags("<script>alert(1)</script>")).toBe("alert(1)");
        expect(stripHTMLTags("<!--x-->hi")).toBe("hi");
        expect(stripHTMLTags(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(stripHTMLTags(null as never)).toBeUndefined();
    });
    it("accepts an empty string", () => {
        expect(typeof stripHTMLTags("")).toBe("string");
    });
    it("accepts a family emoji grapheme", () => {
        expect(typeof stripHTMLTags("👨‍👩‍👧")).toBe("string");
    });
    it("accepts a combining mark", () => {
        expect(typeof stripHTMLTags("e\u0301")).toBe("string");
    });
    it("accepts Arabic text", () => {
        expect(typeof stripHTMLTags("مرحبا")).toBe("string");
    });
    it("accepts CJK text", () => {
        expect(typeof stripHTMLTags("你好")).toBe("string");
    });
});

describe("stripHTMLTags scanning rules", () => {
    it.each([
        {
            value: "a <b>bold</b> c",
            options: {},
            expected: "a bold c",
            scenario: "ordinary tags",
        },
        {
            value: "a <b>x</b> <i>y</i>",
            options: { allowedTags: ["b"] },
            expected: "a <b>x</b> y",
            scenario: "an allowed tag",
        },
        {
            value: "<B>x</B>",
            options: { allowedTags: ["b"] },
            expected: "<B>x</B>",
            scenario: "an allowed tag in capitals",
        },
        {
            value: "<b>x</b>",
            options: { allowedTags: ["B"] },
            expected: "<b>x</b>",
            scenario: "an allowed name in capitals",
        },
        {
            value: "a<!-- x -->b",
            options: {},
            expected: "ab",
            scenario: "a closed comment",
        },
        {
            value: "a <!-- b",
            options: {},
            expected: "a <!-- b",
            scenario: "a comment that is not closed",
        },
        {
            value: "a < b",
            options: {},
            expected: "a < b",
            scenario: "a less-than sign before a space",
        },
        {
            value: "1<2",
            options: {},
            expected: "1<2",
            scenario: "a less-than sign before a digit",
        },
        {
            value: "a <",
            options: {},
            expected: "a <",
            scenario: "a less-than sign at the end",
        },
        {
            value: "a <b",
            options: {},
            expected: "a <b",
            scenario: "a tag that is not closed",
        },
        {
            value: '<a title="x>y">t</a>',
            options: {},
            expected: "t",
            scenario: "a double quoted attribute holding a greater-than sign",
        },
        {
            value: "<a title='x>y'>t</a>",
            options: {},
            expected: "t",
            scenario: "a single quoted attribute holding a greater-than sign",
        },
        {
            value: "<a title='x' href=\"y\">t</a>",
            options: {},
            expected: "t",
            scenario: "two quoted attributes",
        },
        {
            value: '<a title="x>t',
            options: {},
            expected: '<a title="x>t',
            scenario: "a quote that is not closed",
        },
        {
            value: "<br/>x",
            options: {},
            expected: "x",
            scenario: "a self closing tag",
        },
        {
            value: "<h1>x</h1>",
            options: {},
            expected: "x",
            scenario: "a tag name with a digit",
        },
    ])("handles $scenario", ({ value, options, expected }) => {
        expect(stripHTMLTags({ value, ...options })).toBe(expected);
    });

    it.each([
        { allowedTags: "b", scenario: "a string" },
        { allowedTags: ["b", 5], scenario: "a list with a non-string" },
    ])(
        "throws a TypeError when allowedTags is $scenario",
        ({ allowedTags }) => {
            expect(() =>
                stripHTMLTags({ value: "x", allowedTags } as never),
            ).toThrow(TypeError);
        },
    );
});

describe("stripHTMLTags allowed tags", () => {
    it("keeps a tag listed in allowedTags", () => {
        expect(stripHTMLTags({ value: "<b>hi</b>", allowedTags: ["b"] })).toBe(
            "<b>hi</b>",
        );
    });
});
