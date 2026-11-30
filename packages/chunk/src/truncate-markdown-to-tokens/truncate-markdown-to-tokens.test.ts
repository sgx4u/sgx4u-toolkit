import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { estimateTokenCount, truncateMarkdownToTokens } from "../index.js";

function countWords(text: string): number {
    const trimmed = text.trim();
    if (trimmed.length === 0) return 0;
    return trimmed.split(/\s+/).length;
}

function countCodePoints(text: string): number {
    return [...text].length;
}

describe("truncateMarkdownToTokens", () => {
    it("stays within the budget and keeps a prefix except for a re-closed fence", () => {
        fc.assert(
            fc.property(
                fc.string({ maxLength: 48 }),
                fc.integer({ min: 8, max: 30 }),
                (markdown, maxTokens) => {
                    const frozen = Object.freeze({
                        markdown,
                        maxTokens,
                        marker: null,
                    });
                    const result = truncateMarkdownToTokens(frozen);
                    expect(result.estimatedTokens).toBeLessThanOrEqual(
                        maxTokens,
                    );
                    expect(result.estimatedTokens).toBe(
                        estimateTokenCount(result.markdown),
                    );
                    expect(truncateMarkdownToTokens(frozen)).toEqual(result);
                    if (!result.truncated) {
                        expect(result.markdown).toBe(markdown);
                        expect(result.omittedBlocks).toBe(0);
                        return;
                    }
                    const withoutCloser = result.markdown.replace(
                        /\n?(?:`{3,}|~{3,})[ \t]*\n?$/,
                        "",
                    );
                    expect(
                        markdown.startsWith(result.markdown) ||
                            markdown.startsWith(withoutCloser),
                    ).toBe(true);
                    const lastLine =
                        result.markdown
                            .split(/\r\n|\n|\r/)
                            .filter((line) => line.trim().length > 0)
                            .at(-1) ?? "";
                    expect(/^#{1,6}(?:[ \t]|$)/.test(lastLine)).toBe(false);
                },
            ),
            { numRuns: 25 },
        );
    });

    it("returns the input unchanged when it fits", () => {
        const markdown = "# Title\n\nShort paragraph.\n";
        const result = truncateMarkdownToTokens({
            markdown,
            maxTokens: 100,
            countTokens: countWords,
        });
        expect(result).toEqual({
            markdown,
            truncated: false,
            omittedBlocks: 0,
            estimatedTokens: countWords(markdown),
        });
    });

    it("returns empty markdown unchanged", () => {
        const result = truncateMarkdownToTokens({
            markdown: "",
            maxTokens: 10,
        });
        expect(result.truncated).toBe(false);
        expect(result.markdown).toBe("");
        expect(result.estimatedTokens).toBe(0);
    });

    it("keeps a prefix and appends the default marker", () => {
        const markdown = [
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
        ].join("\n");
        const result = truncateMarkdownToTokens({
            markdown,
            maxTokens: 12,
            countTokens: countWords,
        });
        expect(result.truncated).toBe(true);
        expect(result.markdown.startsWith("Alpha beta gamma.")).toBe(true);
        expect(result.markdown).toContain("<!-- truncated:");
        expect(result.markdown).toContain("omitted -->");
        expect(result.omittedBlocks).toBeGreaterThan(0);
        expect(result.estimatedTokens).toBeLessThanOrEqual(12);
        expect(result.estimatedTokens).toBe(countWords(result.markdown));
        expect(result.markdown.includes("Nu xi")).toBe(false);
    });

    it("omits the marker when marker is null", () => {
        const markdown = "Alpha beta gamma.\n\nDelta epsilon zeta.\n";
        const result = truncateMarkdownToTokens({
            markdown,
            maxTokens: 4,
            countTokens: countWords,
            marker: null,
        });
        expect(result.truncated).toBe(true);
        expect(result.markdown).toBe("Alpha beta gamma.\n\n");
        expect(markdown.startsWith(result.markdown)).toBe(true);
        expect(result.estimatedTokens).toBeLessThanOrEqual(4);
    });

    it("uses a custom marker and counts its tokens", () => {
        const markdown = "Alpha beta gamma.\n\nDelta epsilon zeta.\n";
        const result = truncateMarkdownToTokens({
            markdown,
            maxTokens: 4,
            countTokens: countWords,
            marker: (omitted) => `...${omitted.blocks}`,
        });
        expect(result.markdown).toBe(
            `Alpha beta gamma.\n\n...${result.omittedBlocks}`,
        );
        expect(result.estimatedTokens).toBeLessThanOrEqual(4);
    });

    it("splits the first overflowing paragraph on a sentence boundary and stops", () => {
        const markdown = "One two. Three four. Five six.\n\nLater paragraph.\n";
        const result = truncateMarkdownToTokens({
            markdown,
            maxTokens: 4,
            countTokens: countWords,
            marker: null,
        });
        expect(result.markdown).toBe("One two. Three four. ");
        expect(result.markdown.includes("Later")).toBe(false);
        expect(result.omittedBlocks).toBeGreaterThan(0);
    });

    it("drops a trailing heading that would have no content", () => {
        const markdown = "Hello there.\n\n# Next\n\nThis does not fit here.\n";
        const result = truncateMarkdownToTokens({
            markdown,
            maxTokens: 2,
            countTokens: countWords,
            marker: null,
        });
        expect(result.markdown).toBe("Hello there.\n\n");
        expect(result.markdown.includes("# Next")).toBe(false);
    });

    it("keeps a table prefix with its header when one body row fits", () => {
        const markdown = [
            "| h |",
            "| --- |",
            "| a |",
            "| b |",
            "| c |",
            "",
        ].join("\n");
        const result = truncateMarkdownToTokens({
            markdown,
            maxTokens: 22,
            countTokens: countCodePoints,
            marker: null,
        });
        expect(result).toMatchObject({
            markdown: "| h |\n| --- |\n| a |\n",
            truncated: true,
        });
        expect(markdown.startsWith(result.markdown)).toBe(true);
        expect(result.estimatedTokens).toBeLessThanOrEqual(22);
    });

    it("recloses a code fence and keeps at least the minimum code lines", () => {
        const markdown = [
            "```js",
            "one",
            "two",
            "three",
            "four",
            "five",
            "```",
            "",
        ].join("\n");
        const result = truncateMarkdownToTokens({
            markdown,
            maxTokens: 26,
            countTokens: countCodePoints,
            minimumCodeLines: 3,
            marker: null,
        });
        expect(result.markdown).toBe("```js\none\ntwo\nthree\n```\n");
        expect(result.truncated).toBe(true);
        const withoutCloser = result.markdown.replace(/\n```\n$/, "");
        expect(markdown.startsWith(withoutCloser)).toBe(true);
        expect(result.estimatedTokens).toBeLessThanOrEqual(26);
    });

    it("drops a fence when three code lines do not fit", () => {
        const markdown = "Before.\n\n```js\none\ntwo\nthree\nfour\n```\n";
        const result = truncateMarkdownToTokens({
            markdown,
            maxTokens: countCodePoints("Before.\n\n") + 2,
            countTokens: countCodePoints,
            minimumCodeLines: 3,
            marker: null,
        });
        expect(result.markdown.startsWith("Before.")).toBe(true);
        expect(result.markdown.includes("```")).toBe(false);
    });

    it("returns only the marker when nothing else fits", () => {
        const result = truncateMarkdownToTokens({
            markdown: "Hello there friend.\n",
            maxTokens: 2,
            countTokens: countWords,
            marker: () => "…",
        });
        expect(result.markdown).toBe("…");
        expect(result.truncated).toBe(true);
        expect(result.estimatedTokens).toBe(1);
    });

    it("uses estimateTokenCount by default", () => {
        const markdown = "hello";
        const result = truncateMarkdownToTokens({
            markdown,
            maxTokens: 10,
        });
        expect(result.estimatedTokens).toBe(estimateTokenCount(markdown));
        expect(result.truncated).toBe(false);
    });

    it("trims whitespace with no blocks down to the budget", () => {
        const markdown = " ".repeat(40);
        const result = truncateMarkdownToTokens({
            markdown,
            maxTokens: 4,
            marker: null,
        });
        expect(result.truncated).toBe(true);
        expect(markdown.startsWith(result.markdown)).toBe(true);
        expect(result.estimatedTokens).toBeLessThanOrEqual(4);
        expect(result.markdown.length).toBeGreaterThan(0);
    });

    it("splits a blockquote and a list item on a sentence, and drops a short fence", () => {
        const quoted = truncateMarkdownToTokens({
            markdown: "> One two. Three four. Five six.\n",
            maxTokens: 4,
            countTokens: countWords,
            marker: null,
        });
        expect(quoted.markdown.startsWith("> One two.")).toBe(true);
        expect(quoted.markdown.includes("Five")).toBe(false);
        expect(quoted.estimatedTokens).toBeLessThanOrEqual(4);

        const list = truncateMarkdownToTokens({
            markdown: "- One two. Three four. Five six.\n",
            maxTokens: 4,
            countTokens: countWords,
            marker: null,
        });
        expect(list.markdown.startsWith("- One two.")).toBe(true);
        expect(list.estimatedTokens).toBeLessThanOrEqual(4);

        const shortFence = truncateMarkdownToTokens({
            markdown: `\`\`\`\n${"word ".repeat(30)}\n\`\`\`\n`,
            maxTokens: 8,
            countTokens: countWords,
            minimumCodeLines: 3,
            marker: null,
        });
        expect(shortFence.markdown.includes("```")).toBe(false);
        expect(shortFence.estimatedTokens).toBeLessThanOrEqual(8);
    });

    it("puts the marker on its own line and skips an unclosed fence tail", () => {
        const prose = truncateMarkdownToTokens({
            markdown: "Alpha beta. Gamma delta epsilon.",
            maxTokens: 4,
            countTokens: countWords,
            marker: () => "END",
        });
        expect(prose.markdown.startsWith("Alpha beta.")).toBe(true);
        expect(prose.markdown.endsWith("\nEND")).toBe(true);
        expect(prose.estimatedTokens).toBeLessThanOrEqual(4);

        const fence = truncateMarkdownToTokens({
            markdown: "```js\none\ntwo\nthree\n" + "x".repeat(30),
            maxTokens: 40,
            countTokens: countCodePoints,
            minimumCodeLines: 3,
            marker: null,
        });
        expect(fence.truncated).toBe(true);
        expect(fence.markdown.startsWith("```js\n")).toBe(true);
        expect(fence.estimatedTokens).toBeLessThanOrEqual(40);
    });

    it("rejects a marker that is not a function", () => {
        expect(() =>
            truncateMarkdownToTokens({
                markdown: "Hello there.\n",
                maxTokens: 10,
                marker: "note" as unknown as () => string,
            }),
        ).toThrow(/marker/);
        expect(() =>
            truncateMarkdownToTokens(
                null as unknown as { markdown: string; maxTokens: number },
            ),
        ).toThrow(TypeError);
    });

    it("throws when the budget, the marker, or the counter is invalid", () => {
        expect(() =>
            truncateMarkdownToTokens({ markdown: "hi", maxTokens: 0 }),
        ).toThrow(/maxTokens/);
        expect(() =>
            truncateMarkdownToTokens({
                markdown: "hi",
                maxTokens: 10,
                minimumCodeLines: 0,
            }),
        ).toThrow(/minimumCodeLines/);
        expect(() =>
            truncateMarkdownToTokens({
                markdown: "hi",
                maxTokens: 10,
                countTokens: "nope" as unknown as (text: string) => number,
            }),
        ).toThrow(/countTokens/);
        expect(() =>
            truncateMarkdownToTokens({
                markdown: "Hello there.\n\nMore text here.\n",
                maxTokens: 4,
                countTokens: countWords,
                marker: () => 12 as unknown as string,
            }),
        ).toThrow(/expected "options.marker" to return a string/);
        expect(() =>
            truncateMarkdownToTokens({
                markdown: "Hello there.\n\nMore text here.\n",
                maxTokens: 1,
                countTokens: countWords,
            }),
        ).toThrow(
            /expected "options.marker" to fit within "options.maxTokens"/,
        );
        expect(() =>
            truncateMarkdownToTokens({
                markdown: 4 as unknown as string,
                maxTokens: 10,
            }),
        ).toThrow(/expected "options.markdown" to be a string/);
    });
});
