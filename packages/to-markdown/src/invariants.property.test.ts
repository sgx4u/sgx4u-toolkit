import { estimateTokenCount } from "@sgx4u/chunk";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

import { toMarkdown } from "./index.js";

const propertyParameters = { numRuns: 200, seed: 20_261_130 };

// Tags and text pieces that cover every converter path. The text alphabet
// holds Markdown syntax characters but no letters that could spell a tag.
const htmlPiece = fc.constantFrom(
    "<p>",
    "</p>",
    "<div>",
    "</div>",
    "<b>",
    "</b>",
    "<em>",
    "</em>",
    "<del>",
    "</del>",
    "<code>",
    "</code>",
    "<pre>",
    "</pre>",
    '<pre class="lang-x">',
    "<blockquote>",
    "</blockquote>",
    "<ul>",
    "<ol start=3>",
    "</ul>",
    "</ol>",
    "<li>",
    "</li>",
    "<dl>",
    "</dl>",
    "<dt>",
    "<dd>",
    "<h2>",
    "</h2>",
    "<hr>",
    "<br>",
    '<a href="/x (y">',
    "</a>",
    '<img src="i" alt="[a]">',
    '<a href="javascript:x">',
    '<img src="p" width="1" height="1">',
    '<img src="data:i" alt="d">',
    "<button>",
    "</button>",
    "<form>",
    "</form>",
    "<nav>",
    "</nav>",
    "<header>",
    "<footer>",
    "<p hidden>",
    '<div aria-hidden="true">',
    '<div role="banner">',
    "<td>",
    "</td>",
    "<td colspan=2>",
    "<td rowspan=2 align=right>",
    "<th>",
    "<tr>",
    "</tr>",
    "<table>",
    "</table>",
    "<thead>",
    "<tbody>",
    "<tfoot>",
    "<caption>",
    "<colgroup>",
    " ",
    "\n",
    "a",
    "b",
    "1.",
    "*",
    "_",
    "`",
    "#",
    "-",
    "[",
    "]",
    "\\",
    "&amp;",
    "&lt;",
    "|",
);
const htmlLike = fc
    .array(htmlPiece, { maxLength: 40 })
    .map((pieces) => pieces.join(""));

const marker = "ZZHIDDENZZ";

/** Writes text as HTML that decodes back to the same text. */
function toHTMLText(text: string): string {
    return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
}

describe("toMarkdown invariants", () => {
    it("never throws for any string and returns a string", () => {
        fc.assert(
            fc.property(fc.oneof(fc.string(), htmlLike), (html) => {
                expect(typeof toMarkdown(html)).toBe("string");
            }),
            propertyParameters,
        );
    });

    it("returns the same Markdown for the same input", () => {
        fc.assert(
            fc.property(htmlLike, (html) => {
                expect(toMarkdown(html)).toBe(toMarkdown(html));
            }),
            propertyParameters,
        );
    });

    it("never outputs what the llm preset removes, whatever surrounds it", () => {
        fc.assert(
            fc.property(
                htmlLike,
                htmlLike,
                fc.constantFrom(
                    `<nav>${marker}</nav>`,
                    `<aside>${marker}</aside>`,
                    `<form>${marker}</form>`,
                    `<button>${marker}</button>`,
                    `<dialog>${marker}</dialog>`,
                    `<p hidden>${marker}</p>`,
                    `<span aria-hidden="true">${marker}</span>`,
                    `<div role="navigation">${marker}</div>`,
                    `<li hidden>${marker}</li>`,
                    `<script>${marker}</script>`,
                ),
                (before, after, removed) => {
                    const { markdown } = toMarkdown({
                        html: `${before}${removed}${after}`,
                        preset: "llm",
                    });

                    expect(markdown).not.toContain(marker);
                },
            ),
            propertyParameters,
        );
    });

    it("never writes a javascript: link or an empty link with the llm preset", () => {
        fc.assert(
            fc.property(htmlLike, (html) => {
                const { markdown } = toMarkdown({ html, preset: "llm" });

                expect(markdown).not.toMatch(/\]\(javascript:/i);
                expect(markdown).not.toContain("[](");
            }),
            propertyParameters,
        );
    });

    it("is deterministic and never throws with the llm preset", () => {
        fc.assert(
            fc.property(fc.oneof(fc.string(), htmlLike), (html) => {
                const first = toMarkdown({ html, preset: "llm" }).markdown;

                expect(first).toBe(
                    toMarkdown({ html, preset: "llm" }).markdown,
                );
            }),
            propertyParameters,
        );
    });

    it("never outputs the text of a script, style, or comment", () => {
        fc.assert(
            fc.property(
                htmlLike,
                htmlLike,
                fc.constantFrom(
                    `<script>${marker}</script>`,
                    `<style>${marker}</style>`,
                    `<!--${marker}-->`,
                    `<template><p>${marker}</p></template>`,
                ),
                (before, after, hidden) => {
                    expect(
                        toMarkdown(`${before}${hidden}${after}`),
                    ).not.toContain(marker);
                },
            ),
            propertyParameters,
        );
    });

    it("keeps plain words with whitespace collapsed", () => {
        const word = fc.stringMatching(/^[a-z0-9]{1,8}$/);
        const space = fc.constantFrom(" ", "\n", "\t", "  ");
        fc.assert(
            fc.property(
                fc.array(fc.tuple(word, space), {
                    minLength: 1,
                    maxLength: 10,
                }),
                (parts) => {
                    const text = parts
                        .map(([value, gap]) => value + gap)
                        .join("");
                    expect(toMarkdown(text)).toBe(
                        parts.map(([value]) => value).join(" "),
                    );
                },
            ),
            propertyParameters,
        );
    });

    it("keeps every character of escaped text once escapes are removed", () => {
        fc.assert(
            fc.property(fc.string({ unit: "grapheme-ascii" }), (text) => {
                const markdown = toMarkdown(`<p>${toHTMLText(text)}</p>`);
                const unescaped = markdown.replace(/\\([!-/:-@[-`{-~])/g, "$1");
                expect(unescaped).toBe(
                    text.replace(/[\t\n\f\r ]+/g, " ").trim(),
                );
            }),
            propertyParameters,
        );
    });

    it("never puts unescaped text at a line start that would start a block", () => {
        fc.assert(
            fc.property(
                fc.array(
                    fc.constantFrom(
                        "# ",
                        "> ",
                        "- ",
                        "+ ",
                        "* ",
                        "1. ",
                        "2) ",
                        "---",
                        "===",
                        "a",
                        " ",
                    ),
                    { maxLength: 6 },
                ),
                (pieces) => {
                    const markdown = toMarkdown(
                        `<p>${pieces.join("").replaceAll(">", "&gt;")}</p>`,
                    );
                    expect(markdown).not.toMatch(
                        /^(?:#{1,6}(?: |$)|>|[-+*](?: |$)|\d{1,9}[.)](?: |$)|-{3,}$|={1,}$)/,
                    );
                },
            ),
            propertyParameters,
        );
    });

    it("never writes a line of dashes or equals signs that would underline a heading", () => {
        fc.assert(
            fc.property(
                fc.array(
                    fc.constantFrom(
                        "-",
                        "--",
                        "---",
                        "=",
                        "==",
                        "- -",
                        "a",
                        "*",
                    ),
                    { minLength: 1, maxLength: 6 },
                ),
                fc.constantFrom("p", "li", "blockquote"),
                (pieces, container) => {
                    const html = `<${container}>${pieces.join("<br>")}</${container}>`;
                    const lines = toMarkdown(html).split("\n");
                    for (const line of lines) {
                        const text = line.replace(/^(?:> ?)*(?:- )?/, "");
                        expect(text).not.toMatch(/^(?:-+|=+) *$/);
                        // A line of three or more dashes, with the list
                        // marker counted, is a thematic break.
                        expect(line).not.toMatch(/^(?:- ?){3,}$/);
                    }
                },
            ),
            propertyParameters,
        );
    });

    it("keeps spaces outside the formatting that wraps the words next to them", () => {
        const space = fc.constantFrom(" ", "&nbsp;", "&#x3000;", "&#x2003;");
        const mark = fc.constantFrom(
            ["b", "**"],
            ["strong", "**"],
            ["i", "*"],
            ["em", "*"],
            ["del", "~~"],
        );
        const decode = (value: string): string =>
            value
                .replace("&nbsp;", "\u00A0")
                .replace("&#x3000;", "\u3000")
                .replace("&#x2003;", "\u2003");
        fc.assert(
            fc.property(
                space,
                space,
                mark,
                (before, after, [name, delimiter]) => {
                    const markdown = toMarkdown(
                        `<p>a<${name}>${before}x${after}</${name}>b</p>`,
                    );
                    // A plain space is one space between words, and any other
                    // space stays as it is. Both sit outside the delimiters.
                    expect(markdown).toBe(
                        `a${decode(before)}${delimiter}x${delimiter}${decode(after)}b`,
                    );
                },
            ),
            propertyParameters,
        );
    });

    it("writes neighbouring marks of one kind as one run", () => {
        fc.assert(
            fc.property(
                fc.array(fc.constantFrom("b", "strong"), {
                    minLength: 1,
                    maxLength: 8,
                }),
                (names) => {
                    const html = names
                        .map((name, index) => `<${name}>${index}</${name}>`)
                        .join("");
                    const digits = names.map((_, index) => index).join("");
                    expect(toMarkdown(html)).toBe(`**${digits}**`);
                },
            ),
            propertyParameters,
        );
    });

    it("writes every table row on one line with the header's cell count", () => {
        const cellText = fc
            .array(
                fc.constantFrom("a", "|", "\\", "`", "*", "_", "<", "&", " "),
                {
                    maxLength: 8,
                },
            )
            .map((characters) => `a${characters.join("")}`);
        fc.assert(
            fc.property(
                fc.array(fc.array(cellText, { minLength: 1, maxLength: 4 }), {
                    minLength: 1,
                    maxLength: 4,
                }),
                (rows) => {
                    const html = `<table>${rows
                        .map(
                            (cells) =>
                                `<tr>${cells
                                    .map(
                                        (text) =>
                                            `<td>${toHTMLText(text)}</td>`,
                                    )
                                    .join("")}</tr>`,
                        )
                        .join("")}</table>`;
                    const lines = (toMarkdown(html) as string).split("\n");
                    const width = Math.max(
                        ...rows.map((cells) => cells.length),
                    );

                    expect(lines).toHaveLength(rows.length + 1);
                    expect(countCellBoundaries(lines[0] ?? "")).toBe(width + 1);
                    expect(countCellBoundaries(lines[1] ?? "")).toBe(width + 1);
                    for (const line of lines) {
                        expect(line.startsWith("| ")).toBe(true);
                        expect(line.endsWith(" |")).toBe(true);
                    }
                },
            ),
            propertyParameters,
        );
    });
});

describe("toMarkdown token budget invariants", () => {
    // The default marker needs 13 tokens, so these budgets always fit it. The
    // budgets are small and the input long, so most runs trim.
    const budget = fc.integer({ min: 20, max: 60 });
    const sentence = fc
        .array(fc.constantFrom("alpha", "beta", "gamma", "delta", "x", "42"), {
            minLength: 1,
            maxLength: 12,
        })
        .map((parts) => parts.join(" "));
    const block = fc.oneof(
        sentence.map((text) => `<p>${text}</p>`),
        sentence.map((text) => `<h2>${text}</h2>`),
        sentence.map((text) => `<ul><li>${text}<li>${text}</ul>`),
        sentence.map((text) => `<blockquote>${text}</blockquote>`),
        sentence.map((text) => `<pre><code>${text}\n${text}</code></pre>`),
        sentence.map((text) => `<table><tr><th>${text}<tr><td>${text}</table>`),
        sentence.map((text) => `<dl><dt>${text}<dd>${text}</dl>`),
    );
    const longHTML = fc
        .array(block, { minLength: 1, maxLength: 30 })
        .map((blocks) => blocks.join(""));

    it("never exceeds the budget and reports a consistent result", () => {
        fc.assert(
            fc.property(
                fc.oneof(longHTML, longHTML, htmlLike, fc.string()),
                budget,
                fc.constantFrom("llm", "default"),
                (html, maxTokens, preset) => {
                    const result = toMarkdown({ html, maxTokens, preset });

                    expect(result.estimatedTokens).toBeLessThanOrEqual(
                        maxTokens,
                    );
                    expect(result.estimatedTokens).toBe(
                        estimateTokenCount(result.markdown),
                    );
                    expect(result.truncated).toBe(result.omittedBlocks > 0);
                },
            ),
            propertyParameters,
        );
    });

    it("returns the unbudgeted Markdown whenever the budget is large enough", () => {
        fc.assert(
            fc.property(htmlLike, (html) => {
                const full = toMarkdown({ html });
                const result = toMarkdown({
                    html,
                    maxTokens: Math.max(1, full.estimatedTokens),
                });

                expect(result).toEqual(full);
            }),
            propertyParameters,
        );
    });

    it("never throws for a budget that fits the marker, even with no marker", () => {
        fc.assert(
            fc.property(
                longHTML,
                fc.integer({ min: 1, max: 50 }),
                (html, maxTokens) => {
                    const result = toMarkdown({
                        html,
                        maxTokens,
                        truncationMarker: null,
                    });

                    expect(result.estimatedTokens).toBeLessThanOrEqual(
                        maxTokens,
                    );
                    expect(result.markdown).toBe(result.markdown.trimEnd());
                },
            ),
            propertyParameters,
        );
    });

    it("keeps a trimmed result a prefix of the full Markdown when there is no marker", () => {
        fc.assert(
            fc.property(longHTML, budget, (html, maxTokens) => {
                const full = toMarkdown({ html }).markdown;
                const { markdown } = toMarkdown({
                    html,
                    maxTokens,
                    truncationMarker: null,
                });

                expect(full.startsWith(markdown.replace(/```$/, ""))).toBe(
                    true,
                );
            }),
            propertyParameters,
        );
    });
});

/** Counts the pipes that GFM reads as cell boundaries, skipping escaped ones. */
function countCellBoundaries(line: string): number {
    let count = 0;
    for (let index = 0; index < line.length; index += 1) {
        if (line[index] === "\\") index += 1;
        else if (line[index] === "|") count += 1;
    }

    return count;
}
