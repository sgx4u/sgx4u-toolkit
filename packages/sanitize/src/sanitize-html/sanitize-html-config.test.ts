import {
    parseHTMLFragment,
    type HTMLNodeType,
} from "@sgx4u/string/html-parser";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { isDOMClobberingName } from "../constants/dom-clobbering-names.constants.js";
import { createSanitizer, defaultSanitizerConfig } from "../index.js";
import {
    countSanitizePasses,
    createSanitizerPolicy,
    maximumSanitizePasses,
} from "../utils/serialize-sanitized-nodes.util.js";
import type {
    SanitizerConfigType,
    SanitizerElementEntryType,
} from "../index.js";

/*
 * Scenarios for a custom config (the default config is in sanitize-html.test.ts):
 * - elements: an added element, an element with its own attributes, an
 *   entry with removeAttributes, a name in any case, no elements, and an
 *   element that is not listed (dropped with its subtree)
 * - removeElements: a default element is dropped with its subtree
 * - attributes and removeAttributes: a global attribute added, narrowed to
 *   none, and removed from every element
 * - allowedURLSchemes: one added, a narrowed list, an empty list (relative
 *   URLs only), a name in any case, and every URL attribute and srcset
 * - comments and dataAttributes: on and off
 * - id and name: not allowed by default; allowed, a built-in name dropped
 *   with the element kept, names in another case, and a plain name kept
 * - replaceWithChildrenElements: a list item in a list item, a block in a
 *   paragraph, definition lists, table cells, an unwrapped element inside
 *   a dropped subtree, a void element, nested unwrapped elements, an
 *   unwrapped link, and unwrapping that makes a nested link
 * - properties: idempotence for random unwrap lists, and no clobbering
 *   name in the output when id and name are allowed
 */

const propertyParameters = { numRuns: 1000, seed: 20_261_130 };

/**
 * The unwrap properties build a recursive HTML tree and call
 * `createSanitizer` on every run. 1000 runs sat on the 5s Vitest
 * timeout when the file ran in parallel with the other sanitize
 * suites under coverage on CI (Node 22 timed out at 5000ms; the
 * file took 6.1s on the default job when it passed). 200 runs keep
 * the same seed and still cover many unwrap lists, with room to
 * spare. Trees are also depth-capped so a later seed cannot grow
 * without bound.
 */
const unwrapPropertyParameters = { numRuns: 200, seed: 20_261_130 };

/** The default elements without the given names, so they can be unwrapped. */
function defaultElementsWithout(
    names: readonly string[],
): SanitizerElementEntryType[] {
    return defaultSanitizerConfig.elements.filter(
        (entry) =>
            !names.includes(typeof entry === "string" ? entry : entry.name),
    );
}

/** A sanitizer that unwraps `names` and keeps the other default elements. */
function createUnwrappingSanitizer(names: readonly string[]) {
    return createSanitizer({
        ...defaultSanitizerConfig,
        elements: defaultElementsWithout(names),
        replaceWithChildrenElements: names,
    });
}

describe("sanitizeHTML with a custom config", () => {
    describe("elements and attributes", () => {
        it.each([
            {
                scenario: "an added element",
                config: { elements: ["section", "p"] },
                input: "<section><p>a</p><b>b</b></section>",
                expected: "<section><p>a</p></section>",
            },
            {
                scenario:
                    "an element with its own attributes and the global ones",
                config: { elements: [{ name: "span", attributes: ["lang"] }] },
                input: '<span lang="en" title="t">a</span>',
                expected: '<span lang="en" title="t">a</span>',
            },
            {
                scenario: "an element name in another case",
                config: { elements: ["SPAN"] },
                input: "<span>a</span>",
                expected: "<span>a</span>",
            },
            {
                scenario: "an element that is not listed",
                config: { elements: ["p"] },
                input: "<p>a<b>b</b></p><div>c</div>",
                expected: "<p>a</p>",
            },
            {
                scenario: "no elements",
                config: { elements: [] },
                input: "<p>a</p>b",
                expected: "b",
            },
            {
                scenario: "a global attribute added",
                config: { attributes: ["title", "class"] },
                input: '<p class="c" title="t" lang="en">a</p>',
                expected: '<p class="c" title="t">a</p>',
            },
            {
                scenario: "global attributes narrowed to none",
                config: { attributes: [] },
                input: '<p title="t" lang="en">a</p>',
                expected: "<p>a</p>",
            },
            {
                scenario: "an attribute removed from every element",
                config: { removeAttributes: ["title"] },
                input: '<p title="t" lang="en">a</p>',
                expected: '<p lang="en">a</p>',
            },
            {
                scenario: "an attribute removed from one element",
                config: {
                    elements: [
                        {
                            name: "a",
                            attributes: ["href", "title"],
                            removeAttributes: ["title"],
                        },
                        "p",
                    ],
                },
                input: '<a href="/x" title="t">a</a><p title="t">b</p>',
                expected: '<a href="/x">a</a><p title="t">b</p>',
            },
            {
                scenario: "an element in removeElements",
                config: { removeElements: ["b"] },
                input: "<p>a<b>b<i>c</i></b>d</p>",
                expected: "<p>ad</p>",
            },
        ] satisfies {
            scenario: string;
            config: SanitizerConfigType;
            input: string;
            expected: string;
        }[])("applies $scenario", ({ config, input, expected }) => {
            const sanitizer = createSanitizer(config);
            expect(sanitizer.sanitizeHTML(input)).toBe(expected);
            expect(sanitizer.sanitizeHTML(expected)).toBe(expected);
        });
    });

    describe("allowedURLSchemes", () => {
        const urlAttributeCases = [
            {
                scenario: "href on a",
                html: (url: string) => `<a href="${url}">x</a>`,
                dropped: "<a>x</a>",
            },
            {
                scenario: "src on img",
                html: (url: string) => `<img src="${url}">`,
                dropped: "<img>",
            },
            {
                scenario: "cite on blockquote",
                html: (url: string) =>
                    `<blockquote cite="${url}">x</blockquote>`,
                dropped: "<blockquote>x</blockquote>",
            },
        ];

        it.each(urlAttributeCases)(
            "keeps an added scheme on $scenario",
            ({ html }) => {
                const sanitizer = createSanitizer({
                    allowedURLSchemes: ["tel", "FTP"],
                });
                expect(sanitizer.config.allowedURLSchemes).toEqual([
                    "ftp",
                    "tel",
                ]);
                expect(sanitizer.sanitizeHTML(html("tel:+1555"))).toBe(
                    html("tel:+1555"),
                );
                expect(sanitizer.sanitizeHTML(html("Ftp://x/y"))).toBe(
                    html("Ftp://x/y"),
                );
            },
        );

        it.each(urlAttributeCases)(
            "drops a scheme left out of the list on $scenario",
            ({ html, dropped }) => {
                const sanitizer = createSanitizer({
                    allowedURLSchemes: ["tel"],
                });
                expect(sanitizer.sanitizeHTML(html("https://x"))).toBe(dropped);
                expect(sanitizer.sanitizeHTML(html("mailto:a@b.c"))).toBe(
                    dropped,
                );
            },
        );

        it("keeps only relative URLs when the list is empty", () => {
            const sanitizer = createSanitizer({ allowedURLSchemes: [] });
            expect(
                sanitizer.sanitizeHTML(
                    '<a href="/a">x</a><a href="https://x">y</a>',
                ),
            ).toBe('<a href="/a">x</a><a>y</a>');
        });

        it("checks every srcset candidate against the configured list", () => {
            const sanitizer = createSanitizer({
                elements: [{ name: "img", attributes: ["srcset"] }],
                allowedURLSchemes: ["https", "tel"],
            });
            expect(
                sanitizer.sanitizeHTML(
                    '<img srcset="a.png 1x, https://x/b.png 2x">',
                ),
            ).toBe('<img srcset="a.png 1x, https://x/b.png 2x">');
            expect(
                sanitizer.sanitizeHTML(
                    '<img srcset="a.png 1x, http://x/b.png 2x">',
                ),
            ).toBe("<img>");
            expect(
                sanitizer.sanitizeHTML(
                    '<img srcset="https://a.test/a.png 1x,http://tracker.example/pixel.gif 2x">',
                ),
            ).toBe("<img>");
        });

        it("still rejects javascript when the list is empty or wide", () => {
            for (const allowedURLSchemes of [
                [],
                ["http", "https", "mailto", "tel", "ftp", "sms"],
            ]) {
                expect(
                    createSanitizer({ allowedURLSchemes }).sanitizeHTML(
                        '<a href="javascript:alert(1)">x</a>',
                    ),
                ).toBe("<a>x</a>");
            }
        });
    });

    describe("comments and dataAttributes", () => {
        it("keeps a comment only when comments is true", () => {
            expect(
                createSanitizer({ comments: true }).sanitizeHTML("<!-- a -->b"),
            ).toBe("<!-- a -->b");
            expect(
                createSanitizer({ comments: false }).sanitizeHTML(
                    "<!-- a -->b",
                ),
            ).toBe("b");
        });

        it("keeps a data attribute only when dataAttributes is true", () => {
            expect(
                createSanitizer({ dataAttributes: true }).sanitizeHTML(
                    '<p data-a="1">x</p>',
                ),
            ).toBe('<p data-a="1">x</p>');
            expect(
                createSanitizer({ dataAttributes: false }).sanitizeHTML(
                    '<p data-a="1">x</p>',
                ),
            ).toBe("<p>x</p>");
        });
    });

    describe("id and name", () => {
        const allowIDAndName = createSanitizer({
            elements: ["p", { name: "a", attributes: ["name", "href"] }],
            attributes: ["id", "title"],
        });
        const allowIDAndNameUnprefixed = createSanitizer({
            elements: ["p", { name: "a", attributes: ["name", "href"] }],
            attributes: ["id", "title"],
            idPrefix: false,
        });
        const allowReferences = createSanitizer({
            elements: [
                "p",
                "label",
                "td",
                { name: "a", attributes: ["name", "href"] },
                { name: "img", attributes: ["usemap"] },
            ],
            attributes: ["id", "title", "for", "aria-labelledby", "headers"],
        });

        it("are dropped by the default config", () => {
            expect(
                createSanitizer().sanitizeHTML('<p id="intro" name="x">a</p>'),
            ).toBe("<p>a</p>");
        });

        it("prefixes kept values and same-document fragment hrefs by default", () => {
            expect(allowIDAndName.config.needsDomClobberingDenylist).toBe(true);
            expect(allowIDAndName.config.idPrefix).toBe("user-content-");
            expect(
                allowIDAndName.sanitizeHTML(
                    '<p id="intro-1">a</p><a name="section-1" href="#x">b</a>',
                ),
            ).toBe(
                '<p id="user-content-intro-1">a</p><a name="user-content-section-1" href="#user-content-x">b</a>',
            );
        });

        it("keeps a built-in name after the default prefix is applied", () => {
            expect(
                allowIDAndName.sanitizeHTML('<p id="cookie" title="t">a</p>'),
            ).toBe('<p id="user-content-cookie" title="t">a</p>');
            expect(
                allowIDAndName.sanitizeHTML(
                    '<p id="&#99;ookie" title="t">a</p>',
                ),
            ).toBe('<p id="user-content-cookie" title="t">a</p>');
        });

        it("does not double the prefix when the value already starts with it", () => {
            expect(
                allowIDAndName.sanitizeHTML(
                    '<p id="user-content-intro">a</p><a href="#user-content-x">b</a>',
                ),
            ).toBe(
                '<p id="user-content-intro">a</p><a href="#user-content-x">b</a>',
            );
        });

        it("leaves a fragment href alone when id and name are not allowed", () => {
            expect(createSanitizer().sanitizeHTML('<a href="#top">x</a>')).toBe(
                '<a href="#top">x</a>',
            );
        });

        it("does not rewrite a non-fragment href or a bare hash", () => {
            expect(
                allowIDAndName.sanitizeHTML(
                    '<a href="https://example.com/#x">a</a><a href="/path#x">b</a><a href="#">c</a>',
                ),
            ).toBe(
                '<a href="https://example.com/#x">a</a><a href="/path#x">b</a><a href="#">c</a>',
            );
        });

        it("does not rewrite hash-route or text-fragment hrefs", () => {
            expect(
                allowIDAndName.sanitizeHTML(
                    '<a href="#/route">a</a><a href="#:~:text=foo">b</a>',
                ),
            ).toBe('<a href="#/route">a</a><a href="#:~:text=foo">b</a>');
        });

        it("does not rewrite hash-route or text-fragment usemap hashes", () => {
            expect(
                allowReferences.sanitizeHTML(
                    '<img usemap="#/route"><img usemap="#:~:text=foo">',
                ),
            ).toBe('<img usemap="#/route"><img usemap="#:~:text=foo">');
        });

        it("rewrites for, headers, ARIA IDREFs, and usemap hashes to match the prefix", () => {
            expect(
                allowReferences.sanitizeHTML(
                    '<p id="intro">a</p><label for="intro">b</label><td headers="intro other" aria-labelledby="intro">c</td><img usemap="#map">',
                ),
            ).toBe(
                '<p id="user-content-intro">a</p><label for="user-content-intro">b</label><td headers="user-content-intro user-content-other" aria-labelledby="user-content-intro">c</td><img usemap="#user-content-map">',
            );
        });

        it("applies a custom prefix that ends with a hyphen", () => {
            const sanitizer = createSanitizer({
                elements: ["p"],
                attributes: ["id", "title"],
                idPrefix: "note-",
            });
            expect(
                sanitizer.sanitizeHTML('<p id="intro" title="t">a</p>'),
            ).toBe('<p id="note-intro" title="t">a</p>');
            expect(sanitizer.sanitizeHTML('<p id="cookie">a</p>')).toBe(
                '<p id="note-cookie">a</p>',
            );
        });

        it.each([
            { scenario: "document property", value: "cookie" },
            { scenario: "document method", value: "getElementById" },
            { scenario: "document collection", value: "forms" },
            { scenario: "window property", value: "location" },
            { scenario: "window property used as a global", value: "top" },
            { scenario: "form property", value: "submit" },
            { scenario: "node property", value: "attributes" },
            { scenario: "element property", value: "innerHTML" },
            { scenario: "event handler property", value: "onclick" },
            { scenario: "Object.prototype property", value: "constructor" },
            { scenario: "prototype setter", value: "__proto__" },
            { scenario: "node type constant", value: "ELEMENT_NODE" },
        ])(
            "drops the attribute when the prefix is off and the value is a $scenario",
            ({ value }) => {
                expect(isDOMClobberingName(value)).toBe(true);
                expect(
                    allowIDAndNameUnprefixed.sanitizeHTML(
                        `<p id="${value}" title="t">a</p>`,
                    ),
                ).toBe('<p title="t">a</p>');
                expect(
                    allowIDAndNameUnprefixed.sanitizeHTML(
                        `<a name="${value}" href="#x">a</a>`,
                    ),
                ).toBe('<a href="#x">a</a>');
            },
        );

        it.each([
            {
                scenario: "another case, as named lookup is case-sensitive",
                value: "Cookie",
            },
            { scenario: "a prefix of a built-in", value: "cook" },
            { scenario: "a built-in with a suffix", value: "cookie2" },
            { scenario: "a built-in with a space", value: " cookie" },
            { scenario: "an empty value", value: "" },
        ])(
            "keeps a value that is $scenario when the prefix is off",
            ({ value }) => {
                expect(isDOMClobberingName(value)).toBe(false);
                expect(
                    allowIDAndNameUnprefixed.sanitizeHTML(
                        `<p id="${value}">a</p>`,
                    ),
                ).toBe(`<p id="${value}">a</p>`);
            },
        );

        it("keeps a non-clobbering value after the default prefix is applied", () => {
            expect(allowIDAndName.sanitizeHTML('<p id="Cookie">a</p>')).toBe(
                '<p id="user-content-Cookie">a</p>',
            );
            expect(allowIDAndName.sanitizeHTML('<p id="">a</p>')).toBe(
                '<p id="">a</p>',
            );
        });

        it("checks the decoded value when the prefix is off", () => {
            expect(
                allowIDAndNameUnprefixed.sanitizeHTML(
                    '<p id="&#99;ookie" title="t">a</p>',
                ),
            ).toBe('<p title="t">a</p>');
        });

        it.each([
            "ariaActionsElements",
            "browsingTopics",
            "caretRangeFromPoint",
            "featurePolicy",
            "focusGroup",
            "focusGroupStart",
            "onbeforecopy",
            "onbeforecut",
            "onbeforepaste",
            "oncontentvisibilityautostatechange",
            "onmousewheel",
            "onsearch",
            "onscrollsnapchange",
            "onscrollsnapchanging",
            "onwebkitfullscreenchange",
            "onwebkitfullscreenerror",
            "scrollIntoViewIfNeeded",
            "webkitCancelFullScreen",
            "webkitCurrentFullScreenElement",
            "webkitExitFullscreen",
            "webkitFullscreenElement",
            "webkitFullscreenEnabled",
            "webkitHidden",
            "webkitIsFullScreen",
            "webkitRequestFullScreen",
            "webkitRequestFullscreen",
            "webkitVisibilityState",
            "xmlEncoding",
            "xmlStandalone",
            "xmlVersion",
        ])(
            "treats the Chromium document name %s as a clobbering value",
            (value) => {
                expect(isDOMClobberingName(value)).toBe(true);
                expect(
                    allowIDAndNameUnprefixed.sanitizeHTML(
                        `<p id="${value}" title="t">a</p>`,
                    ),
                ).toBe('<p title="t">a</p>');
                expect(
                    allowIDAndName.sanitizeHTML(
                        `<p id="${value}" title="t">a</p>`,
                    ),
                ).toBe(`<p id="user-content-${value}" title="t">a</p>`);
            },
        );
    });

    describe("replaceWithChildrenElements", () => {
        it.each([
            {
                scenario: "a list item in a list item",
                unwrap: ["section"],
                input: "<ul><li>a<section><li>b</section></ul>",
                expected: "<ul><li>a</li><li>b</li></ul>",
            },
            {
                scenario: "a block in a paragraph",
                unwrap: ["span"],
                input: "<p>a<span><div>b</div></span>c</p>",
                expected: "<p>a</p><div>b</div>c",
            },
            {
                scenario: "a heading in a heading",
                unwrap: ["span"],
                input: "<h1>a<span><h2>b</h2></span></h1>",
                expected: "<h1>a</h1><h2>b</h2>",
            },
            {
                scenario: "definition terms",
                unwrap: ["div"],
                input: "<dl><dt>a<div><dt>b<dd>c</div></dl>",
                expected: "<dl><dt>a</dt><dt>b</dt><dd>c</dd></dl>",
            },
            {
                scenario: "a list inside a list item",
                unwrap: ["ul"],
                input: "<ul><li>a<ul><li>b</li></ul></li></ul>",
                expected: "<li>a</li><li>b</li>",
            },
            {
                scenario: "an unwrapped element inside a dropped subtree",
                unwrap: ["span"],
                input: "<script><span>a</span></script><p><span>b</span></p>",
                expected: "<p>b</p>",
            },
            {
                scenario: "a void element",
                unwrap: ["br"],
                input: "a<br>b<br/>c",
                expected: "abc",
            },
            {
                scenario: "nested unwrapped elements",
                unwrap: ["span", "font", "center"],
                input: "<span><font><center><b>a</b></center></font></span>",
                expected: "<b>a</b>",
            },
            {
                scenario: "an unwrapped link",
                unwrap: ["a"],
                input: '<a href="/x"><b>a</b></a>',
                expected: "<b>a</b>",
            },
            {
                scenario: "unwrapping that makes one link contain another",
                unwrap: ["span"],
                input: '<a href="/1">a<span><a href="/2">b</a></span></a>',
                expected: '<a href="/1">ab</a>',
            },
        ])(
            "sanitizes the same twice for $scenario",
            ({ unwrap, input, expected }) => {
                const sanitizer = createUnwrappingSanitizer(unwrap);
                const once = sanitizer.sanitizeHTML(input);
                expect(once).toBe(expected);
                expect(sanitizer.sanitizeHTML(once)).toBe(once);
            },
        );
    });

    describe("re-parse bound", () => {
        const unwrapSection = createUnwrappingSanitizer(["section"]);
        const policy = createSanitizerPolicy(unwrapSection.config);
        // A compact form of the adversarial input that used two passes at
        // every size measured: unwrapping `section` inside `li` leaves
        // `li` in `li`, which only settles on the next parse.
        const worstInput = "<ul>" + "<li>a<section>".repeat(32) + "x</ul>";

        it("uses at most two parse-and-write passes on the worst unwrapping input", () => {
            const { output, passes } = countSanitizePasses(worstInput, policy);
            expect(maximumSanitizePasses).toBe(2);
            expect(passes).toBeLessThanOrEqual(maximumSanitizePasses);
            expect(passes).toBe(2);
            expect(unwrapSection.sanitizeHTML(output)).toBe(output);
        });

        it("keeps unwrapped children when two passes are allowed", () => {
            expect(
                unwrapSection.sanitizeHTML(
                    "<ul><li>a<section><li>b</section></ul>",
                ),
            ).toBe("<ul><li>a</li><li>b</li></ul>");
        });

        it("drops remaining unwrapped elements with their subtree on the last pass", () => {
            const { output, passes } = countSanitizePasses(
                "<ul><li>a<section><li>b</section></ul>",
                policy,
                1,
            );
            expect(passes).toBe(1);
            expect(output).toBe("<ul><li>a</li></ul>");
            expect(unwrapSection.sanitizeHTML(output)).toBe(output);
        });

        it("drops a nested link with its subtree when a last pass cannot unwrap it", () => {
            const nested = createSanitizer();
            const { output, passes } = countSanitizePasses(
                '<a href="/1">x<a href="/2">y</a></a>',
                createSanitizerPolicy(nested.config),
                1,
            );
            expect(passes).toBe(1);
            expect(output).toBe('<a href="/1">x</a>');
            expect(nested.sanitizeHTML(output)).toBe(output);
        });

        it("uses one pass when nothing is unwrapped", () => {
            const { output, passes } = countSanitizePasses(
                "<p>a</p>",
                createSanitizerPolicy(createSanitizer().config),
            );
            expect(passes).toBe(1);
            expect(output).toBe("<p>a</p>");
        });
    });

    describe("properties", () => {
        const unwrapCandidates = [
            "li",
            "ul",
            "ol",
            "p",
            "div",
            "span",
            "a",
            "b",
            "table",
            "tbody",
            "tr",
            "td",
            "th",
            "dl",
            "dt",
            "dd",
            "h1",
            "h2",
            "pre",
            "blockquote",
            "section",
            "font",
            "center",
            "nav",
            "q",
        ];
        // Markup built as a tree of the elements the parser closes on its
        // own, and the unwrapped ones, some left unclosed. Unwrapping then
        // often puts a closing element beside a new parent.
        const structureNames = [
            "li",
            "ul",
            "p",
            "div",
            "h1",
            "h2",
            "dt",
            "dd",
            "a",
            "table",
            "tr",
            "td",
            "b",
            "pre",
        ];
        const unwrapLists = fc.uniqueArray(
            fc.constantFrom(...unwrapCandidates),
            {
                minLength: 1,
                maxLength: 3,
            },
        );
        const casesWithUnwrapList = unwrapLists.chain((unwrap) => {
            const { markup } = fc.letrec<{ markup: string; piece: string }>(
                (tie) => ({
                    piece: fc.oneof(
                        { maxDepth: 3 },
                        {
                            weight: 2,
                            arbitrary: fc.constantFrom(
                                "x",
                                " ",
                                "\n",
                                "&amp;",
                                "<br>",
                                "<script>x</script>",
                                "<!--c-->",
                            ),
                        },
                        {
                            weight: 5,
                            arbitrary: fc
                                .tuple(
                                    fc.constantFrom(
                                        ...structureNames,
                                        ...unwrap,
                                        ...unwrap,
                                    ),
                                    fc.constantFrom(
                                        "",
                                        ' href="/x"',
                                        ' title="t"',
                                    ),
                                    fc.array(tie("piece"), { maxLength: 3 }),
                                    fc.boolean(),
                                )
                                .map(
                                    ([name, attributes, children, isClosed]) =>
                                        `<${name}${attributes}>${children.join("")}${isClosed ? `</${name}>` : ""}`,
                                ),
                        },
                    ),
                    markup: fc
                        .array(tie("piece"), { maxLength: 5 })
                        .map((parts) => parts.join("")),
                }),
            );
            return fc.tuple(fc.constant(unwrap), markup);
        });

        it("returns the same output when run on its own output for any unwrap list", () => {
            fc.assert(
                fc.property(casesWithUnwrapList, ([unwrap, html]) => {
                    const sanitizer = createUnwrappingSanitizer(unwrap);
                    const once = sanitizer.sanitizeHTML(html);
                    expect(sanitizer.sanitizeHTML(once)).toBe(once);
                }),
                unwrapPropertyParameters,
            );
        });

        it("never leaves an unwrapped element in the output", () => {
            fc.assert(
                fc.property(casesWithUnwrapList, ([unwrap, html]) => {
                    const output =
                        createUnwrappingSanitizer(unwrap).sanitizeHTML(html);
                    expect(
                        findElementNamed(
                            parseHTMLFragment(output).children,
                            unwrap,
                        ),
                    ).toBeUndefined();
                }),
                unwrapPropertyParameters,
            );
        });

        it("never outputs an id or name that names a built-in when both are allowed", () => {
            const sanitizer = createSanitizer({
                elements: [
                    "p",
                    "div",
                    { name: "a", attributes: ["name", "href"] },
                ],
                attributes: ["id", "title"],
            });
            const clobbering = fc.constantFrom(
                "cookie",
                "location",
                "top",
                "forms",
                "submit",
                "constructor",
            );
            fc.assert(
                fc.property(
                    clobbering,
                    fc.constantFrom("id", "name", "ID", "Name"),
                    fc.constantFrom('"', "'", ""),
                    fc.constantFrom("", " ", "\t", "/"),
                    (value, attribute, quote, separator) => {
                        const output = sanitizer.sanitizeHTML(
                            `<a${separator || " "}${attribute}=${quote}${value}${quote}>x</a><p ${attribute}=${quote}${value}${quote}>y</p>`,
                        );
                        expect(output).not.toMatch(
                            /(?:id|name)="(?:cookie|location|top|forms|submit|constructor)"/u,
                        );
                    },
                ),
                propertyParameters,
            );
        });
    });
});

/** Returns the name of the first element whose name is in `names`, or undefined. */
function findElementNamed(
    nodes: readonly HTMLNodeType[],
    names: readonly string[],
): string | undefined {
    for (const node of nodes) {
        if (node.type === "element") {
            if (names.includes(node.name)) {
                return node.name;
            }
            const found = findElementNamed(node.children, names);
            if (found !== undefined) {
                return found;
            }
        }
    }
    return undefined;
}
