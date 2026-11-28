import { describe, expect, it } from "vitest";
import { createString } from "./create-string.js";

describe("createString", () => {
    it("binds locale and rejects an unknown key", () => {
        const strings = createString({ locale: "tr-TR" });
        expect(strings.toLowerCase("I")).toBe("ı");
        expect(strings.toLowerCase({ value: "I", locale: "en" })).toBe("i");
        const other = createString();
        expect(other.toLowerCase("I")).toBe("i");
        expect(() => createString({ typo: true } as never)).toThrow(RangeError);
    });

    it("lets one call override truncation, slug, mask, and case defaults", () => {
        const strings = createString({
            locale: "en",
            truncationOmission: "...",
            truncationLocation: "end",
            slugifySeparator: "_",
            slugifyLowerCase: false,
            maskCharacter: "#",
            unmaskedStartLength: 1,
            unmaskedEndLength: 1,
            keepConsecutiveUppercase: true,
            templatePattern: "double-curly",
            wordsPerMinute: 100,
        });
        expect(strings.truncate({ value: "hello", maximumLength: 4 })).toBe(
            "h...",
        );
        expect(
            strings.truncate({
                value: "hello",
                maximumLength: 4,
                omission: "…",
            }),
        ).toBe("hel…");
        expect(strings.slugify("Hello World")).toBe("Hello_World");
        expect(
            strings.slugify({
                value: "Hello World",
                separator: "-",
                lowerCase: true,
            }),
        ).toBe("hello-world");
        expect(strings.maskString("secret")).toBe("s####t");
        expect(strings.toPascalCase("XMLHttpRequest")).toBe("XMLHttpRequest");
        expect(
            strings.toPascalCase({
                value: "XMLHttpRequest",
                keepConsecutiveUppercase: false,
            }),
        ).toBe("XmlHttpRequest");
        expect(strings.getReadingTime("one two")).toEqual({
            words: 2,
            minutes: 0.02,
        });
    });

    it("does not leak slug or title options into other functions", () => {
        const strings = createString({
            titleCaseStyle: "apa",
            slugifySeparator: "_",
            templatePattern: "double-curly",
            unit: "codeUnit",
        });
        expect(
            strings.formatList({
                values: ["Ada", "Grace"],
                locale: "en",
            }),
        ).toBe("Ada and Grace");
        expect(
            strings.truncate({ value: "hello_world", maximumLength: 8 }),
        ).toBe("hello_w…");
        expect(
            strings.interpolate({
                template: "Hello {{name}}",
                values: { name: "Ada" },
            }),
        ).toBe("Hello Ada");
        expect(strings.pad({ value: "😀", maximumLength: 3 })).toBe("😀 ");
        expect(strings.lastIndexOfMatch({ value: "😀😀", search: "😀" })).toBe(
            2,
        );
    });

    it("counts sentences with the same locale as splitSentences", () => {
        const strings = createString({ locale: "th" });
        const text = "หนึ่ง. สอง.";
        expect(strings.countSentences(text)).toBe(
            strings.splitSentences(text)?.length,
        );
        expect(strings.countSentences({ value: text, locale: "en" })).toBe(
            strings.splitSentences({ value: text, locale: "en" })?.length,
        );
    });

    it("keeps two instances independent", () => {
        const turkish = createString({ locale: "tr-TR" });
        const english = createString({ locale: "en" });
        expect(turkish.toLowerCase("I")).toBe("ı");
        expect(english.toLowerCase("I")).toBe("i");
    });

    it("throws for an empty locale, a bad unit, and a bad reading speed", () => {
        expect(() => createString({ locale: "" })).toThrow(RangeError);
        expect(() => createString({ locale: [] })).toThrow(RangeError);
        expect(() => createString({ locale: 1 as never })).toThrow(TypeError);
        expect(() => createString({ unit: "nope" as never })).toThrow(
            RangeError,
        );
        expect(() => createString({ wordsPerMinute: 0 })).toThrow(RangeError);
        expect(() => createString(null as never)).toThrow(TypeError);
    });
});

describe("createString with defaults and non-object arguments", () => {
    it("passes an array argument through without adding defaults", () => {
        const strings = createString({ locale: "tr-TR" });
        expect(strings.capitalize([] as never)).toBe(
            createString().capitalize([] as never),
        );
    });

    it("passes a null argument through without adding defaults", () => {
        const strings = createString({ locale: "tr-TR" });
        expect(strings.capitalize(null as never)).toBeUndefined();
    });
});

describe("createString full configuration and invalid configuration", () => {
    const fullConfiguration = {
        locale: ["en-US"],
        unit: "codePoint",
        keepConsecutiveUppercase: true,
        mergeAmbiguousCharacters: true,
        titleCaseStyle: "apa",
        smallWords: ["of"],
        slugifySeparator: "_",
        slugifyLowerCase: false,
        truncationOmission: "...",
        truncationLocation: "middle",
        maskCharacter: "#",
        unmaskedStartLength: 1,
        unmaskedEndLength: 1,
        collatorSensitivity: "base",
        numericCollation: true,
        normalizeForm: "NFD",
        wordsPerMinute: 100,
        templatePattern: "double-curly",
    } as const;

    it("accepts every option together and keeps consecutive uppercase", () => {
        expect(
            createString(fullConfiguration).toPascalCase("XMLHttpRequest"),
        ).toBe("XMLHttpRequest");
    });

    it("lets a call override the configured slug separator", () => {
        expect(
            createString(fullConfiguration).slugify({
                value: "Hello World",
                separator: "-",
            }),
        ).toBe("Hello-World");
    });

    it("returns undefined when a bound function receives a non-string", () => {
        expect(
            createString(fullConfiguration).truncate({
                value: 1 as never,
                maximumLength: 4,
            }),
        ).toBeUndefined();
    });

    it.each([
        {
            config: { locale: "" },
            errorClass: RangeError,
            scenario: "an empty locale",
        },
        {
            config: { locale: [] },
            errorClass: RangeError,
            scenario: "an empty locale list",
        },
        {
            config: { locale: [""] },
            errorClass: RangeError,
            scenario: "a locale list with an empty entry",
        },
        {
            config: { locale: 1 },
            errorClass: TypeError,
            scenario: "a locale that is a number",
        },
        {
            config: { unit: "nope" },
            errorClass: RangeError,
            scenario: "an unknown unit",
        },
        {
            config: { wordsPerMinute: 0 },
            errorClass: RangeError,
            scenario: "zero words per minute",
        },
        {
            config: { wordsPerMinute: "fast" },
            errorClass: RangeError,
            scenario: "words per minute that is text",
        },
        {
            config: null,
            errorClass: TypeError,
            scenario: "a configuration that is null",
        },
    ])("throws for $scenario", ({ config, errorClass }) => {
        expect(() => createString(config as never)).toThrow(errorClass);
    });
});
