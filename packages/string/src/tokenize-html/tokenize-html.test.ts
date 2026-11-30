import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { unescapeHTMLEntities } from "../html-entities.js";
import { tokenizeHTML } from "../html-parser.js";
import type { HTMLTokenType } from "../html-parser.js";

const propertyParameters = { numRuns: 300, seed: 20_261_130 };

/** Milliseconds one adversarial input may take. */
const adversarialTimeLimit = 30_000;

/** A token without offsets, written short so the expected tables stay readable. */
type SimpleTokenType =
    | { start: string; attributes?: [string, string][]; selfClosing?: true }
    | { end: string }
    | { text: string }
    | { comment: string }
    | { doctype: true };

function simplify(token: HTMLTokenType): SimpleTokenType {
    if (token.type === "start-tag") {
        return {
            start: token.name,
            ...(token.attributes.length > 0 && {
                attributes: token.attributes.map(
                    (attribute): [string, string] => [
                        attribute.name,
                        attribute.value,
                    ],
                ),
            }),
            ...(token.selfClosing && { selfClosing: true as const }),
        };
    }
    if (token.type === "end-tag") return { end: token.name };
    if (token.type === "text") return { text: token.text };
    if (token.type === "comment") return { comment: token.data };

    return { doctype: true };
}

function tokenize(html: string): SimpleTokenType[] {
    return [...tokenizeHTML(html)].map(simplify);
}

/** Pieces that reach every tokenizer state when joined at random. */
const markupPieces = [
    "<",
    ">",
    "/",
    "!",
    "-",
    "--",
    "=",
    '"',
    "'",
    " ",
    "\n",
    "a",
    "B",
    "?",
    "\0",
    "<!--",
    "-->",
    "--!>",
    "<!",
    "</",
    "<script>",
    "</script>",
    "<title>",
    "</title>",
    "<style>",
    "</style>",
    "<textarea>",
    "<plaintext>",
    "<!DOCTYPE",
    "<![CDATA[",
    "&amp;",
    "&amp",
    "&not",
    "&notin;",
    "&#60;",
    "&copy",
    "<a ",
    "<b>",
    "</b>",
    "é",
    "😀",
];

const markupArbitrary = fc
    .array(fc.constantFrom(...markupPieces), { maxLength: 30 })
    .map((pieces) => pieces.join(""));

describe("tokenizeHTML comments", () => {
    it.each([
        {
            html: "<!---->",
            expected: [{ comment: "" }],
            scenario: "an empty comment",
        },
        {
            html: "<!-->x",
            expected: [{ comment: "" }, { text: "x" }],
            scenario: "the abrupt close <!-->",
        },
        {
            html: "<!--->x",
            expected: [{ comment: "" }, { text: "x" }],
            scenario: "the abrupt close <!--->",
        },
        {
            html: "<!--a-->",
            expected: [{ comment: "a" }],
            scenario: "a plain comment",
        },
        {
            html: "<!--a--!>b",
            expected: [{ comment: "a" }, { text: "b" }],
            scenario: "the --!> close",
        },
        {
            html: "<!--a--!-->",
            expected: [{ comment: "a--!" }],
            scenario: "--! followed by -->",
        },
        {
            html: "<!--a--!x-->",
            expected: [{ comment: "a--!x" }],
            scenario: "--! followed by text",
        },
        {
            html: "<!--a---->",
            expected: [{ comment: "a--" }],
            scenario: "extra dashes before >",
        },
        {
            html: "<!--a-b-->",
            expected: [{ comment: "a-b" }],
            scenario: "a single dash inside",
        },
        {
            html: "<!--a--x-->",
            expected: [{ comment: "a--x" }],
            scenario: "a double dash inside",
        },
        {
            html: "<!-- <!-- x -->",
            expected: [{ comment: " <!-- x " }],
            scenario: "a nested opener",
        },
        {
            html: "<!---a-->",
            expected: [{ comment: "-a" }],
            scenario: "a dash right after the opener",
        },
        {
            html: "<!----->",
            expected: [{ comment: "-" }],
            scenario: "five dashes",
        },
        {
            html: "<!--a\0b-->",
            expected: [{ comment: "a\uFFFDb" }],
            scenario: "a null character",
        },
        {
            html: "<!--a",
            expected: [{ comment: "a" }],
            scenario: "the end of input in the data",
        },
        {
            html: "<!--a--",
            expected: [{ comment: "a" }],
            scenario: "the end of input after --",
        },
        {
            html: "<!--a--!",
            expected: [{ comment: "a" }],
            scenario: "the end of input after --!",
        },
        {
            html: "<!--",
            expected: [{ comment: "" }],
            scenario: "the end of input after the opener",
        },
        {
            html: "<!---",
            expected: [{ comment: "" }],
            scenario: "the end of input after <!---",
        },
    ])("reads $scenario", ({ html, expected }) => {
        expect(tokenize(html)).toEqual(expected);
    });
});

describe("tokenizeHTML bogus comments and doctypes", () => {
    it.each([
        {
            html: '<?xml version="1.0"?>',
            expected: [{ comment: '?xml version="1.0"?' }],
            scenario: "a processing instruction",
        },
        {
            html: "<?",
            expected: [{ comment: "?" }],
            scenario: "<? at the end of input",
        },
        {
            html: "</ x>",
            expected: [{ comment: " x" }],
            scenario: "</ followed by a space",
        },
        {
            html: "</3>",
            expected: [{ comment: "3" }],
            scenario: "</ followed by a digit",
        },
        {
            html: "<!x>",
            expected: [{ comment: "x" }],
            scenario: "<! followed by a letter",
        },
        { html: "<!>", expected: [{ comment: "" }], scenario: "<!>" },
        {
            html: "<!",
            expected: [{ comment: "" }],
            scenario: "<! at the end of input",
        },
        {
            html: "<![CDATA[a<b]]>",
            expected: [{ comment: "[CDATA[a<b]]" }],
            scenario: "CDATA outside foreign content",
        },
        {
            html: "<!DOCTYPE html>x",
            expected: [{ doctype: true }, { text: "x" }],
            scenario: "a doctype",
        },
        {
            html: '<!doctype html PUBLIC "a>b">',
            expected: [{ doctype: true }, { text: 'b">' }],
            scenario: "a > inside a public identifier",
        },
        {
            html: "<!DOCTYPE",
            expected: [{ doctype: true }],
            scenario: "a doctype cut off by the end of input",
        },
        {
            html: "<!DOCTYP>",
            expected: [{ comment: "DOCTYP" }],
            scenario: "a misspelled doctype",
        },
    ])("reads $scenario", ({ html, expected }) => {
        expect(tokenize(html)).toEqual(expected);
    });
});

describe("tokenizeHTML tags and attributes", () => {
    it.each([
        {
            html: "<A HREF=x>",
            expected: [{ start: "a", attributes: [["href", "x"]] }],
            scenario: "uppercase names",
        },
        {
            html: '<a href="1" HREF="2">',
            expected: [{ start: "a", attributes: [["href", "1"]] }],
            scenario: "a duplicate attribute",
        },
        {
            html: "<a b c=d>",
            expected: [
                {
                    start: "a",
                    attributes: [
                        ["b", ""],
                        ["c", "d"],
                    ],
                },
            ],
            scenario: "an attribute without a value",
        },
        {
            html: "<a/b/c>",
            expected: [
                {
                    start: "a",
                    attributes: [
                        ["b", ""],
                        ["c", ""],
                    ],
                },
            ],
            scenario: "/ as a separator",
        },
        {
            html: "<a b/>",
            expected: [
                { start: "a", attributes: [["b", ""]], selfClosing: true },
            ],
            scenario: "a self-closing tag",
        },
        {
            html: "<a b=/>",
            expected: [{ start: "a", attributes: [["b", "/"]] }],
            scenario: "an unquoted value of /",
        },
        {
            html: '<a ="x">',
            expected: [{ start: "a", attributes: [['="x"', ""]] }],
            scenario: "= and quotes starting a name",
        },
        {
            html: '<a b"c=d>',
            expected: [{ start: "a", attributes: [['b"c', "d"]] }],
            scenario: "a quote inside a name",
        },
        {
            html: "<a/=b>",
            expected: [{ start: "a", attributes: [["=b", ""]] }],
            scenario: "= after a solidus",
        },
        {
            html: "<a b='x'c>",
            expected: [
                {
                    start: "a",
                    attributes: [
                        ["b", "x"],
                        ["c", ""],
                    ],
                },
            ],
            scenario: "no space after a quoted value",
        },
        {
            html: '<a b=x"y`<=>',
            expected: [{ start: "a", attributes: [["b", 'x"y`<=']] }],
            scenario: "quotes inside an unquoted value",
        },
        {
            html: '<a b = "x" >',
            expected: [{ start: "a", attributes: [["b", "x"]] }],
            scenario: "spaces around =",
        },
        {
            html: "<a b=>",
            expected: [{ start: "a", attributes: [["b", ""]] }],
            scenario: "a missing value",
        },
        {
            html: "<a\tb\nc\fd\re>",
            expected: [
                {
                    start: "a",
                    attributes: [
                        ["b", ""],
                        ["c", ""],
                        ["d", ""],
                        ["e", ""],
                    ],
                },
            ],
            scenario: "every whitespace character",
        },
        {
            html: "<a\0b B\0=1>",
            expected: [{ start: "a\uFFFDb", attributes: [["b\uFFFD", "1"]] }],
            scenario: "null characters in names",
        },
        {
            html: "<a b='\0'>",
            expected: [{ start: "a", attributes: [["b", "\uFFFD"]] }],
            scenario: "a null character in a value",
        },
        {
            html: "</a b=c>",
            expected: [{ end: "a" }],
            scenario: "attributes on an end tag",
        },
        {
            html: "</a/>",
            expected: [{ end: "a" }],
            scenario: "a self-closing end tag",
        },
        {
            html: "<İ>",
            expected: [{ text: "<İ>" }],
            scenario: "a non-ASCII first letter",
        },
        {
            html: "<aİ>",
            expected: [{ start: "aİ" }],
            scenario: "a non-ASCII letter that is not lowercased",
        },
    ])("reads $scenario", ({ html, expected }) => {
        expect(tokenize(html)).toEqual(expected);
    });
});

describe("tokenizeHTML text and the end of input", () => {
    it.each([
        {
            html: "x</>y",
            expected: [{ text: "x" }, { text: "y" }],
            scenario: "</> dropped between text",
        },
        { html: "<", expected: [{ text: "<" }], scenario: "a lone <" },
        { html: "</", expected: [{ text: "</" }], scenario: "a lone </" },
        {
            html: "a < b <3",
            expected: [{ text: "a < b <3" }],
            scenario: "< that does not open a tag",
        },
        { html: '<a b="x', expected: [], scenario: "an unclosed quoted value" },
        {
            html: "<a b=x",
            expected: [],
            scenario: "an unclosed unquoted value",
        },
        {
            html: "x<a",
            expected: [{ text: "x" }],
            scenario: "a tag name cut off",
        },
        { html: "<a b", expected: [], scenario: "an attribute name cut off" },
        {
            html: "<a b ",
            expected: [],
            scenario: "the end of input after an attribute name",
        },
        {
            html: "<a b= ",
            expected: [],
            scenario: "the end of input before a value",
        },
        {
            html: "<a/",
            expected: [],
            scenario: "the end of input after a solidus",
        },
        {
            html: "<a ",
            expected: [],
            scenario: "the end of input before an attribute",
        },
        {
            html: "a\0b",
            expected: [{ text: "a\0b" }],
            scenario: "a null character in data",
        },
        {
            html: "a\r\nb",
            expected: [{ text: "a\r\nb" }],
            scenario: "a carriage return",
        },
        { html: "", expected: [], scenario: "an empty string" },
    ])("reads $scenario", ({ html, expected }) => {
        expect(tokenize(html)).toEqual(expected);
    });
});

describe("tokenizeHTML character references", () => {
    it.each([
        {
            html: '<a href="?a=1&copy=2">',
            value: "?a=1&copy=2",
            scenario: "a legacy name before =",
        },
        {
            html: '<a href="&copyx">',
            value: "&copyx",
            scenario: "a legacy name before a letter",
        },
        {
            html: '<a href="&copy9">',
            value: "&copy9",
            scenario: "a legacy name before a digit",
        },
        {
            html: '<a href="&copy.">',
            value: "©.",
            scenario: "a legacy name before punctuation",
        },
        {
            html: '<a href="&copy;=">',
            value: "©=",
            scenario: "a full name with its semicolon before =",
        },
        {
            html: "<a href=&amp;&lt>",
            value: "&<",
            scenario: "an unquoted value",
        },
        {
            html: "<a href='&#x6A;&#60'>",
            value: "j<",
            scenario: "numeric references",
        },
        {
            html: "<a href='&#x80;&#xDFFF;&#0'>",
            value: "\u20ac\ufffd\ufffd",
            scenario: "remapped and replaced numeric references",
        },
    ])("decodes $scenario in an attribute value", ({ html, value }) => {
        expect(tokenize(html)).toEqual([
            { start: "a", attributes: [["href", value]] },
        ]);
    });

    it.each([
        {
            html: "&copyx",
            text: "©x",
            scenario: "a legacy name before a letter",
        },
        {
            html: "&notin;&notin",
            text: "∉¬in",
            scenario: "a full name and a legacy prefix",
        },
        {
            html: "&ampx;",
            text: "&x;",
            scenario: "a legacy prefix of an unknown name",
        },
        {
            html: "&#60;&#x3c&#X3C;",
            text: "<<<",
            scenario: "numeric references",
        },
        {
            html: "&#0;&#xD800;&#x110000;",
            text: "\ufffd\ufffd\ufffd",
            scenario: "numeric references browsers replace with U+FFFD",
        },
        {
            html: "&#x80;&#x81;&#x9F;&#xFDD0;&#1;",
            text: "\u20ac\u0081\u0178\ufdd0\u0001",
            scenario:
                "numeric references in the Windows-1252 remap range and others that pass through",
        },
        { html: "&unknown;", text: "&unknown;", scenario: "an unknown name" },
    ])("decodes $scenario in text", ({ html, text }) => {
        expect(tokenize(html)).toEqual([{ text }]);
    });
});

describe("tokenizeHTML RCDATA, RAWTEXT, script data, and PLAINTEXT", () => {
    it.each([
        {
            html: "<title><b>&amp;</title>",
            expected: [{ start: "title" }, { text: "<b>&" }, { end: "title" }],
            scenario: "title decodes references and keeps tags as text",
        },
        {
            html: "<textarea></textareax></TEXTAREA>",
            expected: [
                { start: "textarea" },
                { text: "</textareax>" },
                { end: "textarea" },
            ],
            scenario: "textarea ignores a longer end tag name",
        },
        {
            html: '<title></title foo="bar">',
            expected: [{ start: "title" }, { end: "title" }],
            scenario: "an end tag with attributes closes title",
        },
        {
            html: "<title>a",
            expected: [{ start: "title" }, { text: "a" }],
            scenario: "unclosed title",
        },
        {
            html: "<title></titl>",
            expected: [{ start: "title" }, { text: "</titl>" }],
            scenario: "a shorter end tag name",
        },
        {
            html: "<title>\0</title>",
            expected: [
                { start: "title" },
                { text: "\uFFFD" },
                { end: "title" },
            ],
            scenario: "a null character in RCDATA",
        },
        {
            html: "<style>a&amp;<b></style>",
            expected: [
                { start: "style" },
                { text: "a&amp;<b>" },
                { end: "style" },
            ],
            scenario: "style keeps references and tags",
        },
        {
            html: "<xmp><!--</xmp>-->",
            expected: [
                { start: "xmp" },
                { text: "<!--" },
                { end: "xmp" },
                { text: "-->" },
            ],
            scenario: "xmp ends inside a comment opener",
        },
        {
            html: "<iframe><p></iframe/>",
            expected: [{ start: "iframe" }, { text: "<p>" }, { end: "iframe" }],
            scenario: "iframe",
        },
        {
            html: "<noembed><p></noembed>",
            expected: [
                { start: "noembed" },
                { text: "<p>" },
                { end: "noembed" },
            ],
            scenario: "noembed",
        },
        {
            html: "<noframes><p></noframes>",
            expected: [
                { start: "noframes" },
                { text: "<p>" },
                { end: "noframes" },
            ],
            scenario: "noframes",
        },
        {
            html: "<noscript><p></noscript>",
            expected: [
                { start: "noscript" },
                { text: "<p>" },
                { end: "noscript" },
            ],
            scenario: "noscript with scripting enabled",
        },
        {
            html: "<script>a</script>",
            expected: [{ start: "script" }, { text: "a" }, { end: "script" }],
            scenario: "plain script data",
        },
        {
            html: "<SCRIPT>a</Script >",
            expected: [{ start: "script" }, { text: "a" }, { end: "script" }],
            scenario: "a script end tag in mixed case",
        },
        {
            html: "<script></scriptx></script>",
            expected: [
                { start: "script" },
                { text: "</scriptx>" },
                { end: "script" },
            ],
            scenario: "a longer end tag name in script",
        },
        {
            html: "<script><!--</script>x",
            expected: [
                { start: "script" },
                { text: "<!--" },
                { end: "script" },
                { text: "x" },
            ],
            scenario: "an end tag inside the escaped state",
        },
        {
            html: "<script><!--<script></script>--></script>",
            expected: [
                { start: "script" },
                { text: "<!--<script></script>-->" },
                { end: "script" },
            ],
            scenario: "the double escaped state left by </script>",
        },
        {
            html: "<script><!--<script>--></script>",
            expected: [
                { start: "script" },
                { text: "<!--<script>-->" },
                { end: "script" },
            ],
            scenario: "the double escaped state left by -->",
        },
        {
            html: "<script><!--<script></script></script>",
            expected: [
                { start: "script" },
                { text: "<!--<script></script>" },
                { end: "script" },
            ],
            scenario: "an end tag after leaving the double escaped state",
        },
        {
            html: "<script><!--<scripts></script>",
            expected: [
                { start: "script" },
                { text: "<!--<scripts>" },
                { end: "script" },
            ],
            scenario: "a longer name that does not double escape",
        },
        {
            html: "<script><!-x</script>",
            expected: [
                { start: "script" },
                { text: "<!-x" },
                { end: "script" },
            ],
            scenario: "an incomplete escape opener",
        },
        {
            html: "<script><!--a-<b--></script>",
            expected: [
                { start: "script" },
                { text: "<!--a-<b-->" },
                { end: "script" },
            ],
            scenario: "dashes and < in the escaped state",
        },
        {
            html: "<script><!--<script>-<-a</scrip></script>--></script>",
            expected: [
                { start: "script" },
                { text: "<!--<script>-<-a</scrip></script>-->" },
                { end: "script" },
            ],
            scenario: "dashes and < in the double escaped state",
        },
        {
            html: "<script>\0</script>",
            expected: [
                { start: "script" },
                { text: "\uFFFD" },
                { end: "script" },
            ],
            scenario: "a null character in script data",
        },
        {
            html: "<script><!--",
            expected: [{ start: "script" }, { text: "<!--" }],
            scenario: "unclosed escaped script data",
        },
        {
            html: "<plaintext></plaintext><b>",
            expected: [{ start: "plaintext" }, { text: "</plaintext><b>" }],
            scenario: "plaintext to the end of input",
        },
        {
            html: "<script/>x</script>",
            expected: [
                { start: "script", selfClosing: true },
                { text: "x" },
                { end: "script" },
            ],
            scenario: "a self-closing script still reads script data",
        },
        {
            html: "<title></title",
            expected: [{ start: "title" }, { text: "</title" }],
            scenario:
                "an end tag name cut off by the end of input, which stays text",
        },
    ])("reads $scenario", ({ html, expected }) => {
        expect(tokenize(html)).toEqual(expected);
    });
});

describe("tokenizeHTML offsets", () => {
    it("reports UTF-16 offsets for each token", () => {
        expect([...tokenizeHTML('😀<a b="c">d</a><!--e-->')]).toEqual([
            { type: "text", text: "😀", start: 0, end: 2 },
            {
                type: "start-tag",
                name: "a",
                attributes: [{ name: "b", value: "c" }],
                selfClosing: false,
                start: 2,
                end: 11,
            },
            { type: "text", text: "d", start: 11, end: 12 },
            { type: "end-tag", name: "a", start: 12, end: 16 },
            { type: "comment", data: "e", start: 16, end: 24 },
        ]);
    });

    it("ends a comment or doctype cut off by the end of input at the input length", () => {
        expect([...tokenizeHTML("<!--a")]).toEqual([
            { type: "comment", data: "a", start: 0, end: 5 },
        ]);
        expect([...tokenizeHTML("x<!DOCTYPE")]).toEqual([
            { type: "text", text: "x", start: 0, end: 1 },
            { type: "doctype", start: 1, end: 10 },
        ]);
    });
});

describe("tokenizeHTML input", () => {
    it.each([
        { value: undefined, scenario: "undefined" },
        { value: null, scenario: "null" },
        { value: 1, scenario: "a number" },
        { value: { value: "<b>" }, scenario: "an object" },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(tokenizeHTML(value)).toBeUndefined();
    });

    it("reads lazily, so a caller can stop after the first token", () => {
        const tokens = tokenizeHTML("<a>".repeat(3));
        expect(tokens.next().value).toEqual({
            type: "start-tag",
            name: "a",
            attributes: [],
            selfClosing: false,
            start: 0,
            end: 3,
        });
    });

    it("returns a new generator for each call", () => {
        const first = tokenizeHTML("a");
        const second = tokenizeHTML("a");
        expect(first).not.toBe(second);
        expect([...first]).toEqual([...second]);
    });
});

describe("tokenizeHTML adversarial input", () => {
    it.each([
        {
            html: "<b>".repeat(100_000),
            count: 100_000,
            scenario: "100k unclosed b tags",
        },
        {
            html: `<a href="${"a".repeat(1_000_000)}">`,
            count: 1,
            scenario: "a 1 MB attribute value",
        },
        {
            html: `<a href="&${"a".repeat(1_000_000)}">`,
            count: 1,
            scenario: "a 1 MB reference-like attribute value",
        },
        {
            html: "<!--".repeat(100_000),
            count: 1,
            scenario: "100k comment openers",
        },
        {
            html: `<!--${"-!".repeat(500_000)}`,
            count: 1,
            scenario: "1 MB of comment end states",
        },
        {
            html: `<script>${"<!--<script>".repeat(80_000)}`,
            count: 2,
            scenario: "repeated double escapes",
        },
        {
            html: `<title>${"</".repeat(500_000)}`,
            count: 2,
            scenario: "1 MB of near end tags in RCDATA",
        },
        {
            html: `<a ${"b ".repeat(500_000)}>`,
            count: 1,
            scenario: "500k duplicate attributes",
        },
        { html: "<".repeat(1_000_000), count: 1, scenario: "1 MB of <" },
    ])(
        "reads $scenario in linear time",
        ({ html, count }) => {
            const started = performance.now();
            let tokenCount = 0;
            for (const _token of tokenizeHTML(html)) tokenCount += 1;

            expect(tokenCount).toBe(count);
            // A quadratic pass over these inputs is billions of steps and runs
            // for hours. A linear pass takes well under a second locally and a
            // few seconds on CI with coverage, so the ceiling sits far above
            // that and still fails a quadratic regression.
            expect(performance.now() - started).toBeLessThan(
                adversarialTimeLimit,
            );
        },
        2 * adversarialTimeLimit,
    );
});

describe("tokenizeHTML properties", () => {
    it("never throws for any string", () => {
        fc.assert(
            fc.property(
                fc.oneof(fc.string({ unit: "binary" }), markupArbitrary),
                (html) => {
                    expect(() => [...tokenizeHTML(html)]).not.toThrow();
                },
            ),
            propertyParameters,
        );
    });

    it("returns ordered, non-overlapping offsets that cover the input except dropped markup", () => {
        fc.assert(
            fc.property(markupArbitrary, (html) => {
                let previousEnd = 0;
                for (const token of tokenizeHTML(html)) {
                    expect(token.start).toBeGreaterThanOrEqual(previousEnd);
                    expect(token.end).toBeGreaterThan(token.start);
                    // Only </> is dropped before the end of input.
                    expect(html.slice(previousEnd, token.start)).toMatch(
                        /^(?:<\/>)*$/u,
                    );
                    previousEnd = token.end;
                }

                // A tail is </> markup or a tag cut off by the end of input.
                expect(html.slice(previousEnd)).toMatch(
                    /^(?:<\/>)*(?:<[\s\S]*)?$/u,
                );
            }),
            propertyParameters,
        );
    });

    it("decodes text without markup exactly as unescapeHTMLEntities does at html5", () => {
        fc.assert(
            fc.property(
                fc.array(
                    fc.constantFrom(
                        "&",
                        "amp",
                        "amp;",
                        "not",
                        "in;",
                        "#",
                        "x",
                        "3c",
                        "60",
                        ";",
                        "a",
                        " ",
                        "é",
                        "&copy",
                    ),
                    { maxLength: 20 },
                ),
                (pieces) => {
                    const html = pieces.join("");
                    const text = [...tokenizeHTML(html)]
                        .map((token) =>
                            token.type === "text" ? token.text : "",
                        )
                        .join("");
                    expect(text).toBe(
                        unescapeHTMLEntities({ value: html, level: "html5" }),
                    );
                },
            ),
            propertyParameters,
        );
    });

    it("slices back to the source text of every start tag", () => {
        fc.assert(
            fc.property(markupArbitrary, (html) => {
                for (const token of tokenizeHTML(html)) {
                    const source = html.slice(token.start, token.end);
                    if (
                        token.type === "start-tag" ||
                        token.type === "end-tag"
                    ) {
                        expect(source.startsWith("<")).toBe(true);
                        expect(source.endsWith(">")).toBe(true);
                    }
                }
            }),
            propertyParameters,
        );
    });
});

describe("tokenizeHTML caller changes to yielded tokens", () => {
    it("keeps reading script data when the caller renames the start tag", () => {
        const types: string[] = [];
        for (const token of tokenizeHTML("<script><b></script>")) {
            types.push(token.type);
            if (token.type === "start-tag") token.name = "div";
        }

        expect(types).toEqual(["start-tag", "text", "end-tag"]);
    });
});

describe("tokenizeHTML guide examples", () => {
    it("returns the tokens shown in the guide", () => {
        expect([...tokenizeHTML('<a href="?x=1&amp;y=2">Hi</a>')]).toEqual([
            {
                type: "start-tag",
                name: "a",
                attributes: [{ name: "href", value: "?x=1&y=2" }],
                selfClosing: false,
                start: 0,
                end: 23,
            },
            { type: "text", text: "Hi", start: 23, end: 25 },
            { type: "end-tag", name: "a", start: 25, end: 29 },
        ]);
        expect(
            [...tokenizeHTML("<script>a</b></script>")].map(
                (token) => token.type,
            ),
        ).toEqual(["start-tag", "text", "end-tag"]);
    });
});

describe("tokenizeHTML name and determinism properties", () => {
    it("returns the same tokens for the same input", () => {
        fc.assert(
            fc.property(markupArbitrary, (html) => {
                expect([...tokenizeHTML(html)]).toEqual([
                    ...tokenizeHTML(html),
                ]);
            }),
            propertyParameters,
        );
    });

    it("never returns ASCII uppercase letters or U+0000 in tag and attribute names", () => {
        fc.assert(
            fc.property(markupArbitrary, (html) => {
                for (const token of tokenizeHTML(html)) {
                    if (
                        token.type !== "start-tag" &&
                        token.type !== "end-tag"
                    ) {
                        continue;
                    }

                    expect(token.name).not.toMatch(/[A-Z\0]/u);
                    if (token.type === "end-tag") continue;

                    const names = token.attributes.map(
                        (attribute) => attribute.name,
                    );
                    expect(new Set(names).size).toBe(names.length);
                    for (const name of names)
                        expect(name).not.toMatch(/[A-Z\0]/u);
                }
            }),
            propertyParameters,
        );
    });
});
