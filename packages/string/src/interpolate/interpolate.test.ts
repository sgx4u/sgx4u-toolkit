import { describe, expect, it } from "vitest";
import { interpolate } from "./interpolate.js";
describe("interpolate", () => {
    it("fills placeholders and does not evaluate", () => {
        expect(
            interpolate({ template: "Hi {name}", values: { name: "Ada" } }),
        ).toBe("Hi Ada");
        expect(interpolate({ template: "Hi {name}", values: {} })).toBe("Hi ");
        expect(
            interpolate({ template: "Hi {name}", values: {}, missing: "keep" }),
        ).toBe("Hi {name}");
        expect(
            interpolate({
                template: "Hi {{name}}",
                values: { name: "Ada" },
                pattern: "double-curly",
            }),
        ).toBe("Hi Ada");
        expect(() =>
            interpolate({
                template: "a",
                values: [] as unknown as Record<string, unknown>,
            }),
        ).toThrow(TypeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(interpolate(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { template: "", values: { name: "Ada" } },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { template: "👨‍👩‍👧", values: { name: "Ada" } },
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: { template: "e\u0301", values: { name: "Ada" } },
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: { template: "مرحبا", values: { name: "Ada" } },
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: { template: "你好", values: { name: "Ada" } },
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(interpolate(input)).toEqual(expected);
    });
});

describe("interpolate template edge cases", () => {
    it("returns undefined when the template is not a string", () => {
        expect(
            interpolate({ template: 5 as never, values: {} }),
        ).toBeUndefined();
    });

    it.each([
        { template: "a {", expected: "a {", scenario: "an opener at the end" },
        { template: "a {}", expected: "a {}", scenario: "an empty key" },
        {
            template: "a {name",
            expected: "a {name",
            scenario: "a key with no closer",
        },
        {
            template: "a {na me}",
            expected: "a {na me}",
            scenario: "a key with a space",
        },
    ])("keeps $scenario as text", ({ template, expected }) => {
        expect(interpolate({ template, values: { name: "x" } })).toBe(expected);
    });
});
