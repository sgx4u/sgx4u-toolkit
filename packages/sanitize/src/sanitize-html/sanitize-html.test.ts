import {
    parseHTMLFragment,
    type HTMLNodeType,
} from "@sgx4u/string/html-parser";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
    alwaysRejectedSchemes,
    alwaysRemovedElements,
} from "../constants/sanitizer-policy.constants.js";
import {
    createSanitizer,
    defaultSanitizerConfig,
    sanitizeHTML,
} from "../index.js";
import type { SanitizerElementEntryType } from "../index.js";

/*
 * Scenarios:
 * - input type: a string, or a non-string that throws TypeError
 * - elements: allowed (kept), unknown (dropped with subtree),
 *   always-removed (dropped with subtree, raw text included), void (no end
 *   tag), unclosed (closed), stray end tags (dropped), nested `a`
 *   (inner one unwrapped), unwrapped by config (children kept)
 * - attributes: allowed (kept, quoted, escaped), outside the allowlist,
 *   event handlers, style, id and name (dropped until the denylist lands),
 *   data-* off by default and on by config with valid and invalid names
 * - URLs: http, https, mailto, relative (kept); rejected schemes in any
 *   case, with entities, control characters, or leading whitespace
 *   (attribute dropped, element kept); srcset with all good candidates,
 *   one bad candidate, commas inside a URL, and parenthesised descriptors; ping, background, lowsrc, and longdesc scheme-checked, including a later javascript URL in ping; target forces rel=noopener noreferrer, merged with an allowed rel
 * - comments: dropped by default; kept by config when they re-parse as one
 *   comment; dropped when their data could end the comment early
 * - text: escaped, including quotes, `&`, `<`, and `>`; U+0000 and lone
 *   surrogates written as U+FFFD, including in attributes and comments
 * - properties: idempotence; no on* attribute, script or style element,
 *   or disallowed scheme in the output
 */

const voidElements = new Set([
    "embed",
    "frame",
    "link",
    "meta",
    "base",
    "input",
    "keygen",
]);

const propertyParameters = { numRuns: 1000, seed: 20_261_130 };

/** A default policy that also keeps `srcset` on `img`. */
const srcsetSanitizer = createSanitizer({
    elements: [
        ...defaultSanitizerConfig.elements.filter(
            (entry) =>
                entry !== "img" &&
                (typeof entry === "string" || entry.name !== "img"),
        ),
        { name: "img", attributes: ["src", "srcset"] },
    ] satisfies SanitizerElementEntryType[],
});

describe("sanitizeHTML", () => {
    describe("elements", () => {
        it("keeps allowed elements and their allowed attributes", () => {
            expect(
                sanitizeHTML(
                    '<p lang="en" dir="ltr" title="t"><a href="https://example.com/">x</a> <img src="/a.png" alt="A" width="1" height="2"></p>',
                ),
            ).toBe(
                '<p lang="en" dir="ltr" title="t"><a href="https://example.com/">x</a> <img src="/a.png" alt="A" width="1" height="2"></p>',
            );
        });

        it.each(
            alwaysRemovedElements.map((name) => ({
                scenario: name,
                // A void element has no content, and `plaintext` swallows
                // the rest of the input.
                expected: voidElements.has(name)
                    ? "abc"
                    : name === "plaintext"
                      ? "a"
                      : "ac",
            })),
        )(
            "drops the always-removed $scenario element with its content",
            ({ scenario, expected }) => {
                expect(sanitizeHTML(`a<${scenario}>b</${scenario}>c`)).toBe(
                    expected,
                );
            },
        );

        it("writes void elements without an end tag and drops stray end tags", () => {
            expect(sanitizeHTML("a<br/>b</br><hr></hr></p>c")).toBe(
                "a<br>b<hr>c",
            );
        });

        it("closes unclosed elements", () => {
            expect(sanitizeHTML("<ul><li>a<li><b>b")).toBe(
                "<ul><li>a</li><li><b>b</b></li></ul>",
            );
        });

        it("keeps the children of an element listed in replaceWithChildrenElements", () => {
            const sanitizer = createSanitizer({
                ...defaultSanitizerConfig,
                replaceWithChildrenElements: ["font"],
            });
            expect(
                sanitizer.sanitizeHTML('<font color="red"><b>x</b></font>'),
            ).toBe("<b>x</b>");
        });

        it("drops every element and its subtree when no element is allowed", () => {
            expect(
                createSanitizer({ elements: [] }).sanitizeHTML("<b>x</b>y"),
            ).toBe("y");
        });
    });

    describe("attributes", () => {
        it("escapes attribute values and double-quotes them", () => {
            expect(sanitizeHTML("<b title='a\"b&c<d>e'>x</b>")).toBe(
                '<b title="a&quot;b&amp;c&lt;d&gt;e">x</b>',
            );
        });

        it("writes U+0000 and lone surrogates as U+FFFD in text and attributes", () => {
            expect(sanitizeHTML("<p>a\u0000b</p>")).toBe("<p>a\uFFFDb</p>");
            expect(sanitizeHTML("<p>&#0;</p>")).toBe("<p>\uFFFD</p>");
            expect(sanitizeHTML('<p title="a\u0000b">x</p>')).toBe(
                '<p title="a\uFFFDb">x</p>',
            );
            expect(sanitizeHTML('<p title="\uD800">\uDFFF</p>')).toBe(
                '<p title="\uFFFD">\uFFFD</p>',
            );
            expect(sanitizeHTML("<p>👍</p>")).toBe("<p>👍</p>");
        });

        it("keeps data attributes only when dataAttributes is true and the name is plain", () => {
            const input =
                '<p data-id="1" data-x"y="2" data-="3" data-ok.v_1-2="4">z</p>';
            expect(sanitizeHTML(input)).toBe("<p>z</p>");
            expect(
                createSanitizer({ dataAttributes: true }).sanitizeHTML(input),
            ).toBe('<p data-id="1" data-ok.v_1-2="4">z</p>');
        });
    });

    describe("URLs", () => {
        it.each([
            { scenario: "http", url: "http://example.com/" },
            { scenario: "https", url: "https://example.com/a?b=1" },
            { scenario: "mailto", url: "mailto:a@example.com" },
            { scenario: "a relative path", url: "/a/b" },
            { scenario: "a fragment", url: "#top" },
            { scenario: "an empty value", url: "" },
            { scenario: "a colon after a slash", url: "./javascript:x" },
        ])("keeps $scenario", ({ url }) => {
            expect(sanitizeHTML(`<a href="${url}">x</a>`)).toBe(
                `<a href="${url}">x</a>`,
            );
        });

        it.each(alwaysRejectedSchemes.map((scheme) => ({ scenario: scheme })))(
            "drops a $scenario URL but keeps the element",
            ({ scenario }) => {
                expect(sanitizeHTML(`<img src="${scenario}:x" alt="a">`)).toBe(
                    '<img alt="a">',
                );
            },
        );

        it("follows allowedURLSchemes from the config", () => {
            const sanitizer = createSanitizer({
                ...defaultSanitizerConfig,
                allowedURLSchemes: ["https"],
            });
            expect(sanitizer.sanitizeHTML('<a href="http://x">y</a>')).toBe(
                "<a>y</a>",
            );
            expect(sanitizer.sanitizeHTML('<a href="https://x">y</a>')).toBe(
                '<a href="https://x">y</a>',
            );
        });
    });

    describe("srcset", () => {
        it.each([
            {
                scenario: "good candidates",
                srcset: "a.png 1x, https://x/b.png 2x",
            },
            { scenario: "trailing commas on a URL", srcset: "a.png,, b.png" },
            {
                scenario: "commas inside a relative URL",
                srcset: "a.png,b,c 1x, https://x/c.png 2x",
            },
            { scenario: "whitespace only", srcset: " \t\n" },
        ])("keeps $scenario", ({ srcset }) => {
            const output = srcsetSanitizer.sanitizeHTML(
                `<img srcset="${srcset}">`,
            );
            expect(parseHTMLFragment(output).children).toEqual([
                {
                    type: "element",
                    name: "img",
                    attributes: [{ name: "srcset", value: srcset }],
                    children: [],
                },
            ]);
        });

        it.each([
            {
                scenario: "a bad first candidate",
                srcset: "javascript:x 1x, a.png 2x",
            },
            {
                scenario: "a bad last candidate",
                srcset: "a.png 1x, javascript:x 2x",
            },
            {
                scenario: "a bad candidate after a trailing comma",
                srcset: "a.png,, javascript:x",
            },
            {
                scenario: "a bad candidate after a parenthesised descriptor",
                srcset: "a.png (1x), data:x 2x",
            },
            {
                scenario: "a dangerous token inside a parenthesised descriptor",
                srcset: "a.png (x, javascript:y) 1x",
            },
            {
                scenario: "a dangerous token after an invalid descriptor",
                srcset: "a.png 1x,\u0000 javascript:x 2x",
            },
            {
                scenario:
                    "a javascript candidate with no space after the comma",
                srcset: "a.png 1x,javascript:x 2x",
            },
            {
                scenario: "a data candidate with no space after the comma",
                srcset: "a.png 1x,data:x 2x",
            },
            {
                scenario: "a data candidate after a comma and a vertical tab",
                srcset: "a.png 1x,\u000Bdata:x 2x",
            },
            {
                scenario: "a javascript URL after a no-space comma",
                srcset: "a.png,javascript:x",
            },
            {
                scenario: "a scheme-like piece after a comma in a URL",
                srcset: "https://x/w:3,h:2/c.png 1x",
            },
            {
                scenario: "a data URL with commas",
                srcset: "data:image/png,AAAA 1x",
            },
        ])("drops the whole attribute for $scenario", ({ srcset }) => {
            expect(
                srcsetSanitizer.sanitizeHTML(
                    `<img src="a.png" srcset="${srcset}">`,
                ),
            ).toBe('<img src="a.png">');
        });
    });

    describe("URL-bearing attributes", () => {
        const sanitizer = createSanitizer({
            elements: [
                ...defaultSanitizerConfig.elements.filter(
                    (entry) =>
                        entry !== "a" &&
                        entry !== "img" &&
                        entry !== "td" &&
                        (typeof entry === "string" ||
                            (entry.name !== "a" &&
                                entry.name !== "img" &&
                                entry.name !== "td")),
                ),
                { name: "a", attributes: ["href", "ping"] },
                {
                    name: "img",
                    attributes: [
                        "src",
                        "lowsrc",
                        "longdesc",
                        "dynsrc",
                        "srcset",
                        "imagesrcset",
                    ],
                },
                { name: "td", attributes: ["background"] },
            ] satisfies SanitizerElementEntryType[],
        });

        it.each([
            {
                scenario: "ping",
                input: '<a href="https://ok.example/" ping="https://ok.example/p">x</a>',
                expected:
                    '<a href="https://ok.example/" ping="https://ok.example/p">x</a>',
            },
            {
                scenario: "background",
                input: '<td background="https://ok.example/bg.png">x</td>',
                expected: '<td background="https://ok.example/bg.png">x</td>',
            },
            {
                scenario: "lowsrc",
                input: '<img src="https://ok.example/a.png" lowsrc="https://ok.example/b.png">',
                expected:
                    '<img src="https://ok.example/a.png" lowsrc="https://ok.example/b.png">',
            },
            {
                scenario: "longdesc",
                input: '<img src="https://ok.example/a.png" longdesc="https://ok.example/d">',
                expected:
                    '<img src="https://ok.example/a.png" longdesc="https://ok.example/d">',
            },
        ])("keeps a safe $scenario URL", ({ input, expected }) => {
            expect(sanitizer.sanitizeHTML(input)).toBe(expected);
        });

        it.each([
            {
                scenario: "ping",
                input: '<a href="https://ok.example/" ping="javascript:alert(1)">x</a>',
                expected: '<a href="https://ok.example/">x</a>',
            },
            {
                scenario: "background",
                input: '<td background="javascript:alert(1)">x</td>',
                expected: "<td>x</td>",
            },
            {
                scenario: "lowsrc",
                input: '<img src="https://ok.example/a.png" lowsrc="javascript:alert(1)">',
                expected: '<img src="https://ok.example/a.png">',
            },
            {
                scenario: "longdesc",
                input: '<img src="https://ok.example/a.png" longdesc="javascript:alert(1)">',
                expected: '<img src="https://ok.example/a.png">',
            },
            {
                scenario: "dynsrc",
                input: '<img src="https://ok.example/a.png" dynsrc="javascript:alert(1)">',
                expected: '<img src="https://ok.example/a.png">',
            },
            {
                scenario: "a javascript URL later in ping",
                input: '<a href="https://ok.example/" ping="https://ok.example/p javascript:alert(1)">x</a>',
                expected: '<a href="https://ok.example/">x</a>',
            },
            {
                scenario: "a javascript imagesrcset candidate",
                input: '<img src="https://ok.example/a.png" imagesrcset="a.png 1x,javascript:alert(1) 2x">',
                expected: '<img src="https://ok.example/a.png">',
            },
        ])("drops $scenario", ({ input, expected }) => {
            expect(sanitizer.sanitizeHTML(input)).toBe(expected);
        });
    });

    describe("target", () => {
        const withRel = createSanitizer({
            elements: [
                ...defaultSanitizerConfig.elements.filter(
                    (entry) =>
                        entry !== "a" &&
                        (typeof entry === "string" || entry.name !== "a"),
                ),
                { name: "a", attributes: ["href", "target", "rel"] },
            ] satisfies SanitizerElementEntryType[],
        });
        const withoutRel = createSanitizer({
            elements: [
                ...defaultSanitizerConfig.elements.filter(
                    (entry) =>
                        entry !== "a" &&
                        (typeof entry === "string" || entry.name !== "a"),
                ),
                { name: "a", attributes: ["href", "target"] },
            ] satisfies SanitizerElementEntryType[],
        });

        it("writes rel=noopener noreferrer when target is kept and rel is not allowed", () => {
            expect(
                withoutRel.sanitizeHTML(
                    '<a href="https://example.com/" target="victimwin">x</a>',
                ),
            ).toBe(
                '<a href="https://example.com/" target="victimwin" rel="noopener noreferrer">x</a>',
            );
        });

        it("merges noopener and noreferrer with an allowed rel", () => {
            expect(
                withRel.sanitizeHTML(
                    '<a href="https://example.com/" target="_blank" rel="nofollow ugc">x</a>',
                ),
            ).toBe(
                '<a href="https://example.com/" target="_blank" rel="nofollow ugc noopener noreferrer">x</a>',
            );
        });

        it("does not duplicate tokens already present in any ASCII case", () => {
            expect(
                withRel.sanitizeHTML(
                    '<a href="https://example.com/" target="w" rel="NOOPENER nofollow">x</a>',
                ),
            ).toBe(
                '<a href="https://example.com/" target="w" rel="NOOPENER nofollow noreferrer">x</a>',
            );
        });

        it("drops a disallowed author rel and writes only the forced tokens", () => {
            expect(
                withoutRel.sanitizeHTML(
                    '<a href="https://example.com/" target="w" rel="nofollow">x</a>',
                ),
            ).toBe(
                '<a href="https://example.com/" target="w" rel="noopener noreferrer">x</a>',
            );
        });

        it("does not add rel when target is not kept", () => {
            expect(
                sanitizeHTML('<a href="https://example.com/" target="w">x</a>'),
            ).toBe('<a href="https://example.com/">x</a>');
        });
    });

    describe("comments", () => {
        const sanitizer = createSanitizer({
            ...defaultSanitizerConfig,
            comments: true,
        });

        it("keeps a comment when comments is true", () => {
            expect(sanitizer.sanitizeHTML("a<!-- note - here -->b")).toBe(
                "a<!-- note - here -->b",
            );
        });

        it("writes U+0000 and lone surrogates as U+FFFD in comment data", () => {
            expect(sanitizer.sanitizeHTML("<!--a\u0000b-->")).toBe(
                "<!--a\uFFFDb-->",
            );
            expect(sanitizer.sanitizeHTML("<!--\uD800x\uDFFF-->")).toBe(
                "<!--\uFFFDx\uFFFD-->",
            );
        });

        it.each([
            { scenario: "contains <!--", input: "<!--a<!--b-->" },
            { scenario: "ends with <!-", input: "<!--a<!--->" },
        ])("drops a comment whose data $scenario", ({ input }) => {
            expect(sanitizer.sanitizeHTML(input)).not.toContain("<!--");
        });
    });

    describe("input", () => {
        it.each([
            { scenario: "undefined", value: undefined, received: "undefined" },
            { scenario: "a number", value: 1, received: "1" },
            { scenario: "null", value: null, received: "null" },
        ])("throws TypeError for $scenario", ({ value, received }) => {
            const message = `sanitizeHTML: expected "html" to be a string, but received ${received}.`;
            expect(() => sanitizeHTML(value as unknown as string)).toThrow(
                new TypeError(message),
            );
            expect(() =>
                createSanitizer().sanitizeHTML(value as unknown as string),
            ).toThrow(new TypeError(message));
        });

        it("returns an empty string for empty input", () => {
            expect(sanitizeHTML("")).toBe("");
        });
    });

    describe("properties", () => {
        const pieces = fc.constantFrom(
            "<",
            ">",
            "</",
            "/",
            "=",
            '"',
            "'",
            " ",
            "\t",
            "\n",
            "&",
            "&#",
            "&#x6a;",
            "&lt;",
            "x",
            ":",
            "<a href=",
            "<img src=",
            " srcset=",
            " onerror=",
            " onclick=",
            " style=",
            " title=",
            "javascript:",
            "JAVASCRIPT:",
            "data:",
            "vbscript:",
            "https:",
            "java\tscript:",
            "<p>",
            "</p>",
            "<div>",
            "<b>",
            "</b>",
            "<a>",
            "</a>",
            "<li>",
            "<table>",
            "<td>",
            "<pre>",
            "<script>",
            "</script>",
            "<style>",
            "</style>",
            "<svg>",
            "<math>",
            "<template>",
            "<noscript>",
            "<textarea>",
            "<title>",
            "<iframe>",
            "<!--",
            "-->",
            "--!>",
            "<!",
            "<?",
            "]]>",
            "<![CDATA[",
        );
        const htmlLike = fc
            .array(fc.oneof(pieces, fc.string({ maxLength: 4 })), {
                maxLength: 40,
            })
            .map((parts) => parts.join(""));
        const sanitizers = [
            sanitizeHTML,
            srcsetSanitizer.sanitizeHTML,
            createSanitizer({
                ...defaultSanitizerConfig,
                comments: true,
                dataAttributes: true,
            }).sanitizeHTML,
            createSanitizer({
                ...defaultSanitizerConfig,
                elements: defaultSanitizerConfig.elements.filter(
                    (entry) => entry !== "span" && entry !== "div",
                ),
                attributes: [...defaultSanitizerConfig.attributes, "id"],
                replaceWithChildrenElements: ["span", "div", "font"],
            }).sanitizeHTML,
        ];

        it("returns the same output when run on its own output", () => {
            fc.assert(
                fc.property(
                    htmlLike,
                    fc.constantFrom(...sanitizers),
                    (html, sanitize) => {
                        const once = sanitize(html);
                        expect(sanitize(once)).toBe(once);
                    },
                ),
                propertyParameters,
            );
        });

        it("never outputs an event handler, script or style, or a disallowed scheme", () => {
            fc.assert(
                fc.property(
                    htmlLike,
                    fc.constantFrom(...sanitizers),
                    (html, sanitize) => {
                        expect(
                            findUnsafeNode(
                                parseHTMLFragment(sanitize(html)).children,
                            ),
                        ).toBeUndefined();
                    },
                ),
                propertyParameters,
            );
        });
    });
});

const urlAttributeNames = new Set(["href", "src", "cite", "srcset"]);
const safeSchemes = new Set(["http", "https", "mailto"]);

/**
 * Reads a URL scheme the way a browser does, written separately from
 * `getHTMLAttributeURLScheme` so the property does not test the code
 * with itself.
 */
function readScheme(url: string): string | undefined {
    let start = 0;
    while (start < url.length && url.charCodeAt(start) <= 0x20) {
        start += 1;
    }
    const match = /^([a-z][a-z0-9+.-]*):/iu.exec(
        url.slice(start).replaceAll(/[\t\n\r]/gu, ""),
    );
    return match?.[1]?.toLowerCase();
}

/** Returns a description of the first unsafe node, or undefined. */
function findUnsafeNode(nodes: readonly HTMLNodeType[]): string | undefined {
    for (const node of nodes) {
        if (node.type !== "element") {
            continue;
        }
        if (node.name === "script" || node.name === "style") {
            return node.name;
        }
        for (const { name, value } of node.attributes) {
            if (name.startsWith("on") || name === "style") {
                return name;
            }
            // Splitting `srcset` on whitespace and commas finds every URL a
            // browser could fetch, and some descriptor tokens as well.
            const urls = name === "srcset" ? value.split(/[\s,]+/u) : [value];
            const scheme = urls
                .map(readScheme)
                .find(
                    (found) => found !== undefined && !safeSchemes.has(found),
                );
            if (urlAttributeNames.has(name) && scheme !== undefined) {
                return `${name}=${value}`;
            }
        }
        const unsafeChild = findUnsafeNode(node.children);
        if (unsafeChild !== undefined) {
            return unsafeChild;
        }
    }
    return undefined;
}
