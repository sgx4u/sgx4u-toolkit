import { describe, expect, it } from "vitest";
import { chunkText, createChunker, estimateTokenCount } from "../index.js";

function countWords(text: string): number {
    const trimmed = text.trim();
    if (trimmed.length === 0) return 0;
    return trimmed.split(/\s+/).length;
}

describe("createChunker", () => {
    it("binds sizes and still lets a call replace them", () => {
        const chunker = createChunker({
            maxTokens: 2,
            overlapTokens: 0,
            countTokens: countWords,
        });
        const bound = chunker.chunkText({ text: "One two. Three four." });
        expect(bound).toHaveLength(2);

        const overridden = chunker.chunkText({
            text: "One two. Three four.",
            maxTokens: 8,
        });
        expect(overridden).toHaveLength(1);
    });

    it("ignores an explicit undefined size and keeps the bound default", () => {
        const chunker = createChunker({
            maxTokens: 2,
            overlapTokens: 0,
            countTokens: countWords,
        });
        const chunks = chunker.chunkText({
            text: "One two. Three four.",
            maxTokens: undefined,
        } as unknown as Parameters<typeof chunker.chunkText>[0]);
        expect(chunks).toHaveLength(2);

        const truncated = chunker.truncateMarkdownToTokens({
            markdown: "One two three.\n",
            maxTokens: undefined,
            marker: null,
        } as unknown as Parameters<typeof chunker.truncateMarkdownToTokens>[0]);
        expect(truncated.truncated).toBe(true);
        expect(truncated.estimatedTokens).toBeLessThanOrEqual(2);
    });

    it("does not change the package functions or share state between chunkers", () => {
        let firstCalls = 0;
        const first = createChunker({
            maxTokens: 4,
            overlapTokens: 0,
            countTokens: (text) => {
                firstCalls += 1;
                return countWords(text);
            },
        });
        const second = createChunker({
            preset: "openai",
            maxTokens: 2,
            overlapTokens: 0,
            countTokens: () => 1,
        });

        first.chunkText({ text: "One two." });
        const callsAfterFirst = firstCalls;
        second.chunkText({ text: "One two." });
        expect(firstCalls).toBe(callsAfterFirst);

        expect(
            chunkText({ text: "hello", maxTokens: 10, overlapTokens: 0 })[0]
                ?.tokenCount,
        ).toBe(estimateTokenCount("hello"));
        expect(second.chunkText({ text: "abcd" })[0]?.tokenCount).toBe(1);
    });

    it("binds maxTokens and countTokens for truncation", () => {
        const chunker = createChunker({
            maxTokens: 2,
            overlapTokens: 0,
            countTokens: countWords,
        });
        const result = chunker.truncateMarkdownToTokens({
            markdown: "One two three.\n",
            marker: null,
        });
        expect(result.truncated).toBe(true);
        expect(result.estimatedTokens).toBeLessThanOrEqual(2);
    });

    it("applies a call preset after the stored sizes", () => {
        const chunker = createChunker({ maxTokens: 50, overlapTokens: 0 });
        const chunks = chunker.chunkText({
            text: "One two. Three four. Five six. Seven eight.",
            preset: "default",
            countTokens: countWords,
            overlapTokens: 0,
        });
        expect(chunks).toHaveLength(1);
    });

    it("uses package defaults when no config is passed", () => {
        const chunker = createChunker();
        const text = "# Title\n\nHello.\n";
        const chunks = chunker.chunkMarkdown({
            text,
            maxTokens: 20,
            overlapTokens: 0,
        });
        expect(chunks[0]?.headingPath).toEqual(["Title"]);
        expect(chunks[0]?.tokenCount).toBe(estimateTokenCount(text));
    });

    it("lets a truncation call replace the bound counter, marker, and code lines", () => {
        const chunker = createChunker({
            maxTokens: 30,
            overlapTokens: 0,
            locale: "fr",
        });
        const result = chunker.truncateMarkdownToTokens({
            markdown: "```js\none\ntwo\nthree\nfour\nfive\n```\n",
            maxTokens: 26,
            countTokens: (value) => [...value].length,
            minimumCodeLines: 3,
            marker: null,
        });
        expect(result.markdown).toBe("```js\none\ntwo\nthree\n```\n");
        expect(result.estimatedTokens).toBeLessThanOrEqual(26);
    });

    it("uses the default marker when a truncation call omits it", () => {
        const chunker = createChunker({
            maxTokens: 12,
            overlapTokens: 0,
            countTokens: countWords,
        });
        const result = chunker.truncateMarkdownToTokens({
            markdown: [
                "Alpha beta gamma.",
                "",
                "Delta epsilon zeta.",
                "",
                "Eta theta iota.",
                "",
                "Kappa lambda mu.",
                "",
                "Nu xi omicron.",
                "",
            ].join("\n"),
        });
        expect(result.truncated).toBe(true);
        expect(result.markdown).toContain("<!-- truncated:");
        expect(result.estimatedTokens).toBeLessThanOrEqual(12);
    });

    it("lets a truncation call replace the bound locale", () => {
        const markdown = "Πώς είσαι; Καλά είμαι.\n\nNext paragraph here.\n";
        const chunker = createChunker({
            maxTokens: 3,
            overlapTokens: 0,
            countTokens: countWords,
            locale: "en",
        });
        const fromBound = chunker.truncateMarkdownToTokens({
            markdown,
            marker: null,
        });
        const fromCall = chunker.truncateMarkdownToTokens({
            markdown,
            marker: null,
            locale: "el",
        });
        expect(fromCall.markdown).toBe("Πώς είσαι; ");
        expect(fromBound.markdown).not.toBe(fromCall.markdown);
    });

    it("throws at creation when the stored sizes cannot be used", () => {
        expect(() => createChunker({ maxTokens: 10 })).toThrow(RangeError);
        expect(() => createChunker([] as never)).toThrow(TypeError);
        expect(() => createChunker({ locale: "not a locale !!!" })).toThrow(
            /locale/,
        );
    });
});
