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
 *   one bad candidate, commas inside a URL, and parenthesised descriptors
 * - comments: dropped by default; kept by config when they re-parse as one
 *   comment; dropped when their data could end the comment early
 * - text: escaped, including quotes, `&`, `<`, and `>`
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
    describe("XSS vectors", () => {
        it.each([
            {
                scenario: "script element",
                input: "<script>alert(1)</script>ok",
                expected: "ok",
            },
            {
                scenario: "uppercase script",
                input: "<SCRIPT>alert(1)</SCRIPT>ok",
                expected: "ok",
            },
            {
                scenario: "script with a src",
                input: '<script src="//evil.test/x.js"></script>',
                expected: "",
            },
            {
                scenario: "unclosed script swallows the rest",
                input: "<script>alert(1)<p>x</p>",
                expected: "",
            },
            {
                scenario: "style element",
                input: "<style>*{x:expression(alert(1))}</style>ok",
                expected: "ok",
            },
            {
                scenario: "img onerror",
                input: "<img src=x onerror=alert(1)>",
                expected: '<img src="x">',
            },
            {
                scenario: "uppercase event handler",
                input: "<b ONCLICK=alert(1)>x</b>",
                expected: "<b>x</b>",
            },
            {
                scenario: "event handler after a slash",
                input: "<b/onclick=alert(1)>x</b>",
                expected: "<b>x</b>",
            },
            {
                scenario: "event handler without quotes or spaces",
                input: '<img src="x"onerror="alert(1)">',
                expected: '<img src="x">',
            },
            {
                scenario: "body onload",
                input: "<body onload=alert(1)>x",
                expected: "",
            },
            {
                scenario: "svg onload",
                input: "<svg onload=alert(1)><b>x</b></svg>",
                expected: "",
            },
            {
                scenario: "svg script",
                input: "<svg><script>alert(1)</script></svg>",
                expected: "",
            },
            {
                scenario: "math with a link",
                input: '<math><mtext><a href="javascript:alert(1)">x</a></mtext></math>',
                expected: "",
            },
            {
                scenario: "iframe",
                input: '<iframe src="javascript:alert(1)"></iframe>ok',
                expected: "ok",
            },
            {
                scenario: "iframe srcdoc",
                input: '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
                expected: "",
            },
            {
                scenario: "object data",
                input: '<object data="javascript:alert(1)"></object>',
                expected: "",
            },
            {
                scenario: "embed",
                input: '<embed src="javascript:alert(1)">',
                expected: "",
            },
            {
                scenario: "form action",
                input: '<form action="javascript:alert(1)"><b>x</b></form>',
                expected: "",
            },
            {
                scenario: "button formaction",
                input: '<button formaction="javascript:alert(1)">x</button>',
                expected: "",
            },
            {
                scenario: "input autofocus onfocus",
                input: "<input autofocus onfocus=alert(1)>",
                expected: "",
            },
            {
                scenario: "meta refresh",
                input: '<meta http-equiv="refresh" content="0;url=javascript:alert(1)">',
                expected: "",
            },
            {
                scenario: "base href",
                input: '<base href="javascript:alert(1)//">',
                expected: "",
            },
            {
                scenario: "link import",
                input: '<link rel="import" href="//evil.test">',
                expected: "",
            },
            {
                scenario: "javascript href",
                input: '<a href="javascript:alert(1)">x</a>',
                expected: "<a>x</a>",
            },
            {
                scenario: "uppercase scheme",
                input: '<a href="JaVaScRiPt:alert(1)">x</a>',
                expected: "<a>x</a>",
            },
            {
                scenario: "entity-encoded scheme",
                input: '<a href="&#106;avascript:alert(1)">x</a>',
                expected: "<a>x</a>",
            },
            {
                scenario: "hex entity without semicolon",
                input: '<a href="&#x6A&#x61vascript:alert(1)">x</a>',
                expected: "<a>x</a>",
            },
            {
                scenario: "named entity colon",
                input: '<a href="javascript&colon;alert(1)">x</a>',
                expected: "<a>x</a>",
            },
            {
                scenario: "tab inside the scheme",
                input: '<a href="jav\tascript:alert(1)">x</a>',
                expected: "<a>x</a>",
            },
            {
                scenario: "encoded newline inside the scheme",
                input: '<a href="jav&#x0A;ascript:alert(1)">x</a>',
                expected: "<a>x</a>",
            },
            {
                scenario: "leading control characters",
                input: '<a href="\u0001 javascript:alert(1)">x</a>',
                expected: "<a>x</a>",
            },
            {
                scenario: "vbscript",
                input: '<a href="vbscript:msgbox(1)">x</a>',
                expected: "<a>x</a>",
            },
            {
                scenario: "data URL on img",
                input: '<img src="data:image/svg+xml,<svg onload=alert(1)>">',
                expected: "<img>",
            },
            {
                scenario: "data URL on a",
                input: '<a href="data:text/html,<script>alert(1)</script>">x</a>',
                expected: "<a>x</a>",
            },
            {
                scenario: "javascript cite",
                input: '<blockquote cite="javascript:alert(1)">x</blockquote>',
                expected: "<blockquote>x</blockquote>",
            },
            {
                scenario: "unlisted scheme",
                input: '<a href="file:///etc/passwd">x</a>',
                expected: "<a>x</a>",
            },
            {
                scenario: "style attribute",
                input: '<p style="background:url(javascript:alert(1))">x</p>',
                expected: "<p>x</p>",
            },
            {
                scenario: "attribute breakout with quotes",
                input: '<a title="x&quot; onclick=&quot;alert(1)">y</a>',
                expected: '<a title="x&quot; onclick=&quot;alert(1)">y</a>',
            },
            {
                scenario: "markup inside an attribute value",
                input: '<p title="</p><script>alert(1)</script>">x</p>',
                expected:
                    '<p title="&lt;/p&gt;&lt;script&gt;alert(1)&lt;/script&gt;">x</p>',
            },
            {
                scenario: "escaped markup in text",
                input: "&lt;script&gt;alert(1)&lt;/script&gt;",
                expected: "&lt;script&gt;alert(1)&lt;/script&gt;",
            },
            {
                scenario: "comment hiding a script",
                input: "<!--<script>alert(1)</script>-->ok",
                expected: "ok",
            },
            {
                scenario: "comment closed by --!>",
                input: "<!--x--!><img src=x onerror=alert(1)>",
                expected: '<img src="x">',
            },
            {
                scenario: "conditional comment",
                input: "<!--[if IE]><script>alert(1)</script><![endif]-->",
                expected: "",
            },
            {
                scenario: "processing instruction",
                input: "<?xml-stylesheet href=x?><b>x</b>",
                expected: "<b>x</b>",
            },
            {
                scenario: "CDATA outside foreign content",
                input: "<![CDATA[<script>alert(1)</script>]]>",
                expected: "alert(1)]]&gt;",
            },
            {
                scenario: "noscript mXSS",
                input: '<noscript><p title="</noscript><img src=x onerror=alert(1)>">',
                expected: '<img src="x">&quot;&gt;',
            },
            {
                scenario: "template content",
                input: "<template><img src=x onerror=alert(1)></template>",
                expected: "",
            },
            {
                scenario: "textarea raw text",
                input: "<textarea><img src=x onerror=alert(1)></textarea>",
                expected: "",
            },
            {
                scenario: "title raw text",
                input: "<title><img src=x onerror=alert(1)></title>",
                expected: "",
            },
            {
                scenario: "xmp raw text",
                input: "<xmp><img src=x onerror=alert(1)></xmp>",
                expected: "",
            },
            {
                scenario: "plaintext swallows the rest",
                input: "<plaintext><b>x</b>",
                expected: "",
            },
            {
                scenario: "unknown element dropped with subtree",
                input: "<custom-el><b>x</b></custom-el>ok",
                expected: "ok",
            },
            {
                scenario: "nested links",
                input: '<a href="/1">x<a href="/2">y</a></a>',
                expected: '<a href="/1">xy</a>',
            },
            {
                scenario: "null byte in a tag name",
                input: "<scr\u0000ipt>alert(1)</scr\u0000ipt>",
                expected: "",
            },
            {
                scenario: "doctype",
                input: "<!DOCTYPE html><b>x</b>",
                expected: "<b>x</b>",
            },
        ])("removes the $scenario vector", ({ input, expected }) => {
            expect(sanitizeHTML(input)).toBe(expected);
            expect(sanitizeHTML(expected)).toBe(expected);
        });
    });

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
                scenario: "a comma inside a URL",
                srcset: "a.png,b,c 1x, https://x/w:3,h:2/c.png 2x",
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
