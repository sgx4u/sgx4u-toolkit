import { estimateTokenCount } from "@sgx4u/chunk";
import { describe, expect, it } from "vitest";

import { createMarkdownConverter, toMarkdown } from "../index.js";
import type { MarkdownConverterConfigType } from "../index.js";

const words = "word ".repeat(30);
const manyParagraphs = Array.from(
    { length: 10 },
    (_, index) => `<p>Paragraph ${index}. ${words}</p>`,
).join("");
const page =
    "<nav>menu</nav><p><a href='/a'>a</a><mark>m</mark><sub>s</sub></p>";

/** Passes a config that `exactOptionalPropertyTypes` would reject. */
function asConfig(value: unknown): MarkdownConverterConfigType {
    return value as MarkdownConverterConfigType;
}

describe("createMarkdownConverter", () => {
    it("converts like toMarkdown when there is no config", () => {
        for (const converter of [
            createMarkdownConverter(),
            createMarkdownConverter({}),
        ]) {
            expect(converter.toMarkdown(page)).toBe(toMarkdown(page));
            expect(converter.toMarkdown({ html: page })).toEqual(
                toMarkdown({ html: page }),
            );
        }
    });

    it("applies the stored defaults to the string and options forms", () => {
        const converter = createMarkdownConverter({
            preset: "llm",
            baseURL: "https://example.com/",
            dropElements: ["MARK"],
        });

        expect(converter.toMarkdown(page)).toBe("[a](https://example.com/a)s");
        expect(converter.toMarkdown({ html: page }).markdown).toBe(
            "[a](https://example.com/a)s",
        );
    });

    it("applies a stored budget to both forms", () => {
        const converter = createMarkdownConverter({
            maxTokens: 80,
            truncationMarker: null,
        });
        const result = converter.toMarkdown({ html: manyParagraphs });

        expect(result.truncated).toBe(true);
        expect(result.estimatedTokens).toBeLessThanOrEqual(80);
        expect(converter.toMarkdown(manyParagraphs)).toBe(result.markdown);
    });

    it("lets a defined field on a call replace the stored one", () => {
        const converter = createMarkdownConverter({
            preset: "llm",
            baseURL: "https://example.com/",
            dropElements: ["mark"],
        });

        expect(
            converter.toMarkdown({ html: page, preset: "default" }).markdown,
        ).toBe("menu\n\n[a](https://example.com/a)s");
        expect(
            converter.toMarkdown({ html: page, dropElements: ["sub"] })
                .markdown,
        ).toBe("[a](https://example.com/a)m");
        expect(
            converter.toMarkdown({ html: page, baseURL: "https://other.org/" })
                .markdown,
        ).toBe("[a](https://other.org/a)s");
    });

    it("keeps the stored default for an undefined field", () => {
        const converter = createMarkdownConverter({ preset: "llm" });

        expect(
            converter.toMarkdown({
                html: page,
                preset: undefined,
            } as unknown as Parameters<typeof converter.toMarkdown>[0])
                .markdown,
        ).toBe(toMarkdown({ html: page, preset: "llm" }).markdown);
    });

    it("treats a null truncationMarker on a call as a value, not as unset", () => {
        const converter = createMarkdownConverter({
            maxTokens: 80,
            truncationMarker: () => "[stored]",
        });

        expect(converter.toMarkdown({ html: manyParagraphs }).markdown).toMatch(
            /\[stored\]$/,
        );
        expect(
            converter.toMarkdown({
                html: manyParagraphs,
                truncationMarker: null,
            }).markdown,
        ).not.toContain("[");
    });

    it("lets a call override the stored budget and countTokens", () => {
        const converter = createMarkdownConverter({
            maxTokens: 1000,
            countTokens: () => 1,
        });

        expect(converter.toMarkdown({ html: manyParagraphs }).truncated).toBe(
            false,
        );
        expect(
            converter.toMarkdown({
                html: manyParagraphs,
                maxTokens: 80,
                countTokens: estimateTokenCount,
            }).truncated,
        ).toBe(true);
    });

    it("keeps converters independent of each other and of toMarkdown", () => {
        const llm = createMarkdownConverter({ preset: "llm" });
        const plain = createMarkdownConverter();

        expect(llm.toMarkdown("<nav>n</nav>x")).toBe("x");
        expect(plain.toMarkdown("<nav>n</nav>x")).toBe("n\n\nx");
        expect(toMarkdown("<nav>n</nav>x")).toBe("n\n\nx");
    });

    it("is not affected by changes to the config after creation", () => {
        const dropElements = ["mark"];
        const config = { dropElements, preset: "llm" as const };
        const converter = createMarkdownConverter(config);

        dropElements.push("sub");
        config.preset = "default" as "llm";

        expect(converter.toMarkdown(page)).toBe("[a](/a)s");
    });

    it("does not change the config", () => {
        const config = { dropElements: ["MARK"], maxTokens: 50 };
        createMarkdownConverter(config).toMarkdown(manyParagraphs);

        expect(config).toEqual({ dropElements: ["MARK"], maxTokens: 50 });
    });

    it("ignores an html field in the config", () => {
        const converter = createMarkdownConverter(
            asConfig({ html: "<p>stored</p>" }),
        );

        expect(converter.toMarkdown("<p>call</p>")).toBe("call");
    });

    it("accepts explicit undefined for every config field", () => {
        const converter = createMarkdownConverter(
            asConfig({
                preset: undefined,
                baseURL: undefined,
                dropElements: undefined,
                maxTokens: undefined,
                countTokens: undefined,
                truncationMarker: undefined,
                minimumCodeLines: undefined,
            }),
        );

        expect(converter.toMarkdown(page)).toBe(toMarkdown(page));
    });

    it("validates a call's options with the toMarkdown names", () => {
        const converter = createMarkdownConverter({ preset: "llm" });

        expect(() => converter.toMarkdown({ html: "x", maxTokens: 0 })).toThrow(
            new RangeError(
                'toMarkdown: expected "options.maxTokens" to be a positive integer, but received 0.',
            ),
        );
        expect(() => converter.toMarkdown(5 as unknown as string)).toThrow(
            new TypeError(
                'toMarkdown: expected "html" to be a string or an options object, but received 5.',
            ),
        );
    });

    it("fails when a stored marker cannot fit a call's budget", () => {
        const converter = createMarkdownConverter({ maxTokens: 5 });

        expect(() => converter.toMarkdown(manyParagraphs)).toThrow(
            new RangeError(
                'toMarkdown: expected "truncationMarker" to fit within "maxTokens", but received marker token count 13 and maxTokens 5.',
            ),
        );
    });

    describe("invalid config", () => {
        it.each([
            { scenario: "null", value: null, received: "null" },
            { scenario: "a string", value: "x", received: '"x"' },
            { scenario: "a number", value: 1, received: "1" },
            {
                scenario: "an array",
                value: [],
                received: "an array of length 0",
            },
        ])("throws TypeError for $scenario", ({ value, received }) => {
            expect(() => createMarkdownConverter(asConfig(value))).toThrow(
                new TypeError(
                    `createMarkdownConverter: expected "config" to be an object, but received ${received}.`,
                ),
            );
        });

        it.each([
            {
                config: { preset: 1 },
                error: new TypeError(
                    'createMarkdownConverter: expected "config.preset" to be either "default" or "llm", but received 1.',
                ),
            },
            {
                config: { preset: "x" },
                error: new RangeError(
                    'createMarkdownConverter: expected "config.preset" to be either "default" or "llm", but received "x".',
                ),
            },
            {
                config: { baseURL: 1 },
                error: new TypeError(
                    'createMarkdownConverter: expected "config.baseURL" to be a string, but received 1.',
                ),
            },
            {
                config: { baseURL: "/relative" },
                error: new RangeError(
                    'createMarkdownConverter: expected "config.baseURL" to be an absolute URL, but received "/relative".',
                ),
            },
            {
                config: { dropElements: "nav" },
                error: new TypeError(
                    'createMarkdownConverter: expected "config.dropElements" to be an array of element names, but received "nav".',
                ),
            },
            {
                config: { dropElements: ["nav", 2] },
                error: new TypeError(
                    'createMarkdownConverter: expected "config.dropElements[1]" to be a string, but received 2.',
                ),
            },
            {
                config: { maxTokens: 0 },
                error: new RangeError(
                    'createMarkdownConverter: expected "config.maxTokens" to be a positive integer, but received 0.',
                ),
            },
            {
                config: { countTokens: "x" },
                error: new TypeError(
                    'createMarkdownConverter: expected "config.countTokens" to be a function, but received "x".',
                ),
            },
            {
                config: { truncationMarker: "x" },
                error: new TypeError(
                    'createMarkdownConverter: expected "config.truncationMarker" to be a function or null, but received "x".',
                ),
            },
            {
                config: { minimumCodeLines: 1.5 },
                error: new RangeError(
                    'createMarkdownConverter: expected "config.minimumCodeLines" to be a positive integer, but received 1.5.',
                ),
            },
        ])("throws for $config", ({ config, error }) => {
            expect(() => createMarkdownConverter(asConfig(config))).toThrow(
                error,
            );
        });
    });
});
