import { describe, expect, it } from "vitest";

import { toMarkdown } from "../index.js";

describe("toMarkdown", () => {
    describe("documents and paragraphs", () => {
        it.each([
            { scenario: "empty input", html: "", expected: "" },
            { scenario: "whitespace only", html: " \n\t ", expected: "" },
            { scenario: "plain text", html: "Hello", expected: "Hello" },
            {
                scenario: "a paragraph per p element",
                html: "<p>One</p><p>Two</p>",
                expected: "One\n\nTwo",
            },
            {
                scenario: "text around a block becomes its own paragraph",
                html: "a<div>b</div>c",
                expected: "a\n\nb\n\nc",
            },
            {
                scenario: "nested containers",
                html: "<section><article><div><p>x</p></div></article></section>",
                expected: "x",
            },
            {
                scenario: "custom elements as blocks",
                html: "<my-card>a</my-card><my-card>b</my-card>",
                expected: "a\n\nb",
            },
            {
                scenario: "an empty paragraph",
                html: "<p> </p><p>x</p>",
                expected: "x",
            },
            {
                scenario: "a whole document with head and body",
                html: "<!doctype html><html><head><title>T</title></head><body><p>x</p></body></html>",
                expected: "x",
            },
        ])("converts $scenario", ({ html, expected }) => {
            expect(toMarkdown(html)).toBe(expected);
        });

        it("collapses whitespace as a browser renders it", () => {
            expect(toMarkdown("<p>  a \n\t b  </p>")).toBe("a b");
            expect(toMarkdown("<p>a <span> b </span> c</p>")).toBe("a b c");
        });

        it("keeps a non-breaking space", () => {
            expect(toMarkdown("<p>a&nbsp;b</p>")).toBe("a\u00a0b");
        });

        it("decodes character references", () => {
            expect(toMarkdown("<p>&copy; &#x41; &lt;3</p>")).toBe("© A <3");
        });
    });

    describe("dropped content", () => {
        it.each([
            "script",
            "style",
            "noscript",
            "template",
            "svg",
            "math",
            "iframe",
            "object",
            "canvas",
        ])("drops %s with its content", (name) => {
            expect(toMarkdown(`<p>a<${name}>hidden</${name}>b</p>`)).toBe("ab");
        });

        it("drops head and embed", () => {
            expect(toMarkdown("<head><meta>hidden</head><embed>x")).toBe("x");
        });

        it("drops comments", () => {
            expect(toMarkdown("a<!-- hidden -->b")).toBe("ab");
        });

        it("drops dropped elements inside code", () => {
            expect(toMarkdown("<code>a<style>x</style>b</code>")).toBe("`ab`");
        });

        it("drops extra elements from dropElements, ignoring ASCII case", () => {
            expect(
                toMarkdown({
                    html: "<nav>menu</nav><p>body</p><ASIDE>side</ASIDE>",
                    dropElements: ["NAV", "aside"],
                }).markdown,
            ).toBe("body");
        });

        it("keeps the default drop list when dropElements is given", () => {
            expect(
                toMarkdown({
                    html: "<script>x</script>y",
                    dropElements: ["nav"],
                }).markdown,
            ).toBe("y");
        });
    });

    describe("headings", () => {
        it.each([1, 2, 3, 4, 5, 6])(
            "converts h%i to an ATX heading",
            (level) => {
                expect(toMarkdown(`<h${level}>Title</h${level}>`)).toBe(
                    `${"#".repeat(level)} Title`,
                );
            },
        );

        it("keeps inline formatting and puts a br on the same line", () => {
            expect(toMarkdown("<h2>A <em>b</em><br>c</h2>")).toBe("## A *b* c");
        });

        it("escapes a trailing # run that would close the heading", () => {
            expect(toMarkdown("<h2>Learn C #</h2>")).toBe("## Learn C \\#");
            expect(toMarkdown("<h2>C#</h2>")).toBe("## C#");
        });

        it("escapes heading text that would start another block", () => {
            expect(toMarkdown("<h1># tag</h1>")).toBe("# \\# tag");
        });

        it("drops an empty heading", () => {
            expect(toMarkdown("<h1> </h1><p>x</p>")).toBe("x");
        });
    });

    describe("line breaks and rules", () => {
        it("turns one br into a hard line break", () => {
            expect(toMarkdown("<p>a<br>b</p>")).toBe("a\\\nb");
        });

        it("turns two br into a paragraph break", () => {
            expect(toMarkdown("<p>a<br><br><br>b</p>")).toBe("a\n\nb");
        });

        it("drops br at the start and end", () => {
            expect(toMarkdown("<p><br>a<br></p>")).toBe("a");
        });

        it("converts hr to a thematic break", () => {
            expect(toMarkdown("<p>a</p><hr><p>b</p>")).toBe("a\n\n---\n\nb");
        });
    });

    describe("inline formatting", () => {
        it.each([
            {
                scenario: "strong",
                html: "<strong>x</strong>",
                expected: "**x**",
            },
            { scenario: "b", html: "<b>x</b>", expected: "**x**" },
            { scenario: "em", html: "<em>x</em>", expected: "*x*" },
            { scenario: "i", html: "<i>x</i>", expected: "*x*" },
            { scenario: "del", html: "<del>x</del>", expected: "~~x~~" },
            { scenario: "s", html: "<s>x</s>", expected: "~~x~~" },
            {
                scenario: "strike",
                html: "<strike>x</strike>",
                expected: "~~x~~",
            },
            {
                scenario: "strong inside emphasis",
                html: "<em>a <strong>b</strong></em>",
                expected: "*a **b***",
            },
            {
                scenario: "emphasis inside a word",
                html: "un<em>believ</em>able",
                expected: "un*believ*able",
            },
            {
                scenario: "nested strong once",
                html: "<b><strong>x</strong></b>",
                expected: "**x**",
            },
            {
                scenario: "nested emphasis once",
                html: "<i><em>x</em></i>",
                expected: "*x*",
            },
            {
                scenario: "nested strikethrough once",
                html: "<del><s>x</s></del>",
                expected: "~~x~~",
            },
            {
                scenario: "whitespace moved outside the delimiters",
                html: "a<b> b </b>c",
                expected: "a **b** c",
            },
            {
                scenario: "whitespace-only formatting as plain space",
                html: "a<b> </b>c",
                expected: "a c",
            },
            {
                scenario: "empty formatting as nothing",
                html: "a<em></em>b",
                expected: "ab",
            },
            {
                scenario: "unknown inline elements as their text",
                html: "<span>a</span><u>b</u><mark>c</mark>",
                expected: "abc",
            },
            {
                scenario: "a block inside inline content as separate words",
                html: "<span>a<div>b</div>c</span>",
                expected: "a b c",
            },
        ])("converts $scenario", ({ html, expected }) => {
            expect(toMarkdown(html)).toBe(expected);
        });
    });

    describe("inline code", () => {
        it.each([
            { scenario: "code", html: "<code>x</code>", expected: "`x`" },
            { scenario: "kbd", html: "<kbd>Ctrl</kbd>", expected: "`Ctrl`" },
            { scenario: "samp", html: "<samp>out</samp>", expected: "`out`" },
            { scenario: "tt", html: "<tt>t</tt>", expected: "`t`" },
            {
                scenario: "markup characters unescaped",
                html: "<code>a*b_[c]</code>",
                expected: "`a*b_[c]`",
            },
            {
                scenario: "a backtick inside with a longer fence",
                html: "<code>a ` b</code>",
                expected: "``a ` b``",
            },
            {
                scenario: "padding around a leading backtick",
                html: "<code>`x</code>",
                expected: "`` `x ``",
            },
            {
                scenario: "padding around a trailing backtick",
                html: "<code>x``</code>",
                expected: "``` x`` ```",
            },
            {
                scenario: "nested formatting as plain text",
                html: "<code>a <b>b</b></code>",
                expected: "`a b`",
            },
            {
                scenario: "collapsed whitespace",
                html: "<code> a \n b </code>",
                expected: "`a b`",
            },
            {
                scenario: "empty code",
                html: "a<code> </code>b",
                expected: "ab",
            },
            {
                scenario: "a pre inside inline content",
                html: "<span><pre>x</pre></span>",
                expected: "`x`",
            },
        ])("converts $scenario", ({ html, expected }) => {
            expect(toMarkdown(html)).toBe(expected);
        });
    });

    describe("links", () => {
        it.each([
            {
                scenario: "a link",
                html: '<a href="https://example.com">site</a>',
                expected: "[site](https://example.com)",
            },
            {
                scenario: "a title",
                html: '<a href="/x" title="The &quot;x&quot; \\ page">x</a>',
                expected: '[x](/x "The \\"x\\" \\\\ page")',
            },
            {
                scenario: "an empty title as no title",
                html: '<a href="/x" title=" ">x</a>',
                expected: "[x](/x)",
            },
            {
                scenario: "a link without href as text",
                html: "<a name=top>Top</a>",
                expected: "Top",
            },
            {
                scenario: "an empty href",
                html: '<a href="">x</a>',
                expected: "[x]()",
            },
            {
                scenario: "a link without text",
                html: '<a href="/x"></a>',
                expected: "[](/x)",
            },
            {
                scenario: "spaces and angle brackets percent-encoded",
                html: '<a href="/a b<c>">x</a>',
                expected: "[x](/a%20b%3Cc%3E)",
            },
            {
                scenario: "balanced parentheses kept",
                html: '<a href="/wiki/Go_(language)">Go</a>',
                expected: "[Go](/wiki/Go_(language))",
            },
            {
                scenario: "unbalanced parentheses escaped",
                html: '<a href="/a)b(">x</a>',
                expected: "[x](/a\\)b\\()",
            },
            {
                scenario: "backslash escaped so it cannot escape what follows",
                html: '<a href="/a\\)b\\">x</a>',
                expected: "[x](/a\\\\\\)b\\\\)",
            },
            {
                scenario: "backslash escaped with balanced parentheses",
                html: '<a href="/a\\(b)">x</a>',
                expected: "[x](/a\\\\(b))",
            },
            {
                scenario:
                    "surrounding whitespace and newlines stripped from the URL",
                html: '<a href=" \n/x\ty ">x</a>',
                expected: "[x](/xy)",
            },
            {
                scenario: "formatting inside link text",
                html: '<a href="/x">a <b>b</b></a>',
                expected: "[a **b**](/x)",
            },
            {
                scenario: "whitespace moved outside the brackets",
                html: 'a<a href="/x"> b </a>c',
                expected: "a [b](/x) c",
            },
            {
                scenario: "a link inside a link as text",
                html: '<a href="/a">x <a href="/b">y</a></a>',
                expected: "[x y](/a)",
            },
            {
                scenario: "a block inside a link",
                html: '<a href="/x"><div>Title</div><p>More</p></a>',
                expected: "[Title More](/x)",
            },
            {
                scenario: "brackets in link text escaped",
                html: '<a href="/x">[1]</a>',
                expected: "[\\[1\\]](/x)",
            },
        ])("converts $scenario", ({ html, expected }) => {
            expect(toMarkdown(html)).toBe(expected);
        });

        it("resolves relative URLs against baseURL", () => {
            expect(
                toMarkdown({
                    html: '<a href="../p?q=1">x</a> <img src="i.png" alt="i">',
                    baseURL: "https://example.com/a/b/",
                }).markdown,
            ).toBe(
                "[x](https://example.com/a/p?q=1) ![i](https://example.com/a/b/i.png)",
            );
        });

        it("keeps a URL the URL parser rejects as written", () => {
            expect(
                toMarkdown({
                    html: '<a href="http://[bad">x</a>',
                    baseURL: "https://example.com/",
                }).markdown,
            ).toBe("[x](http://[bad)");
        });

        it("keeps URLs as written without baseURL", () => {
            expect(toMarkdown({ html: '<a href="../p">x</a>' }).markdown).toBe(
                "[x](../p)",
            );
        });
    });

    describe("images", () => {
        it.each([
            {
                scenario: "an image",
                html: '<img src="a.png" alt="A cat">',
                expected: "![A cat](a.png)",
            },
            {
                scenario: "an image with a title",
                html: '<img src="a.png" alt="A" title="T">',
                expected: '![A](a.png "T")',
            },
            {
                scenario: "an image without alt",
                html: '<img src="a.png">',
                expected: "![](a.png)",
            },
            {
                scenario: "an image without src as its alt text",
                html: '<img alt="[logo]">',
                expected: "\\[logo\\]",
            },
            {
                scenario: "an image without src or alt as nothing",
                html: "a<img>b",
                expected: "ab",
            },
            {
                scenario: "brackets in alt escaped",
                html: '<img src="a.png" alt="a [b]">',
                expected: "![a \\[b\\]](a.png)",
            },
            {
                scenario: "an image inside a link",
                html: '<a href="/x"><img src="a.png" alt="A"></a>',
                expected: "[![A](a.png)](/x)",
            },
        ])("converts $scenario", ({ html, expected }) => {
            expect(toMarkdown(html)).toBe(expected);
        });
    });

    describe("escaping", () => {
        it.each([
            {
                scenario: "snake_case",
                text: "snake_case",
                expected: "snake_case",
            },
            {
                scenario: "a leading underscore",
                text: "_init",
                expected: "\\_init",
            },
            { scenario: "a spaced asterisk", text: "2 * 3", expected: "2 * 3" },
            {
                scenario: "an asterisk in a word",
                text: "a*b",
                expected: "a\\*b",
            },
            { scenario: "a spaced tilde", text: "a ~ b", expected: "a ~ b" },
            { scenario: "a tilde", text: "~a", expected: "\\~a" },
            { scenario: "a backtick", text: "a`b", expected: "a\\`b" },
            { scenario: "brackets", text: "[x]", expected: "\\[x\\]" },
            { scenario: "parentheses", text: "(note)", expected: "(note)" },
            {
                scenario: "a tag-like <",
                text: "&lt;div&gt;",
                expected: "\\<div>",
            },
            { scenario: "a comparison <", text: "1 < 2", expected: "1 < 2" },
            {
                scenario: "a character reference",
                text: "&amp;amp;",
                expected: "\\&amp;",
            },
            {
                scenario: "a numeric reference",
                text: "&amp;#65;",
                expected: "\\&#65;",
            },
            {
                scenario: "a lone ampersand",
                text: "A &amp; B",
                expected: "A & B",
            },
            {
                scenario: "a Windows path",
                text: "C:\\dir\\file",
                expected: "C:\\dir\\file",
            },
            {
                scenario: "a backslash before punctuation",
                text: "a\\*",
                expected: "a\\\\\\*",
            },
            {
                scenario: "a trailing backslash",
                text: "a\\",
                expected: "a\\\\",
            },
            { scenario: "a hash mid-line", text: "a # b", expected: "a # b" },
            { scenario: "a pipe", text: "a | b", expected: "a | b" },
        ])("escapes $scenario only where needed", ({ text, expected }) => {
            expect(toMarkdown(`<p>${text}</p>`)).toBe(expected);
        });

        it.each([
            { scenario: "an ATX heading", text: "# a", expected: "\\# a" },
            { scenario: "a lone hash", text: "#", expected: "\\#" },
            { scenario: "a hashtag", text: "#tag", expected: "#tag" },
            {
                scenario: "seven hashes",
                text: "####### a",
                expected: "####### a",
            },
            { scenario: "a blockquote", text: "&gt; a", expected: "\\> a" },
            { scenario: "a dash list item", text: "- a", expected: "\\- a" },
            { scenario: "a plus list item", text: "+ a", expected: "\\+ a" },
            {
                scenario: "an asterisk list item",
                text: "* a",
                expected: "\\* a",
            },
            {
                scenario: "an ordered list item",
                text: "1. a",
                expected: "1\\. a",
            },
            {
                scenario: "a parenthesis list item",
                text: "2) a",
                expected: "2\\) a",
            },
            {
                scenario: "a number in a sentence",
                text: "2024 was",
                expected: "2024 was",
            },
            {
                scenario: "a version number",
                text: "1.5 is",
                expected: "1.5 is",
            },
            { scenario: "a thematic break", text: "---", expected: "\\---" },
            {
                scenario: "a spaced underscore break",
                text: "_ _ _",
                expected: "\\_ _ \\_",
            },
            { scenario: "a setext underline", text: "===", expected: "\\===" },
            {
                scenario: "a table delimiter row",
                text: "|---|:-:|",
                expected: "\\|---|:-:|",
            },
            { scenario: "a hyphenated word", text: "-word", expected: "-word" },
        ])("escapes $scenario at the start of a line", ({ text, expected }) => {
            expect(toMarkdown(`<p>${text}</p>`)).toBe(expected);
            expect(toMarkdown(`<p>x<br>${text}</p>`)).toBe(`x\\\n${expected}`);
        });

        it("does not escape emitted markup at the start of a line", () => {
            expect(toMarkdown("<p><b>bold</b> start</p>")).toBe(
                "**bold** start",
            );
            expect(toMarkdown("<p><em>a</em></p>")).toBe("*a*");
        });
    });

    describe("elements without their own Markdown form yet", () => {
        it.each([
            {
                scenario: "a table as one line of cell text per row",
                html: "<table><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>2</td></tr></table>",
                expected: "A B\n\n1 2",
            },
            {
                scenario: "list items as paragraphs",
                html: "<ul><li>a</li><li>b<ol><li>c</li></ol></li></ul>",
                expected: "a\n\nb\n\nc",
            },
            {
                scenario: "a blockquote as paragraphs",
                html: "<blockquote><p>a</p>b</blockquote>",
                expected: "a\n\nb",
            },
            {
                scenario: "pre as a paragraph with whitespace collapsed",
                html: "<pre>a  b\n c</pre>",
                expected: "a b c",
            },
            {
                scenario: "a definition list as paragraphs",
                html: "<dl><dt>A</dt><dd>1</dd></dl>",
                expected: "A\n\n1",
            },
            {
                scenario: "list-marker text escaped inside a list item",
                html: "<ul><li>- a</li><li>1. b</li></ul>",
                expected: "\\- a\n\n1\\. b",
            },
        ])("converts $scenario", ({ html, expected }) => {
            expect(toMarkdown(html)).toBe(expected);
        });
    });
    describe("options object", () => {
        it("returns the Markdown in a result object", () => {
            expect(toMarkdown({ html: "<b>x</b>" })).toEqual({
                markdown: "**x**",
            });
        });

        it("accepts explicit undefined for optional fields", () => {
            expect(
                toMarkdown({
                    html: "x",
                    baseURL: undefined,
                    dropElements: undefined,
                } as unknown as Parameters<typeof toMarkdown>[0]),
            ).toEqual({ markdown: "x" });
        });

        it("does not change the options or the dropElements array", () => {
            const dropElements = ["NAV"];
            const options = { html: "<nav>a</nav>b", dropElements };
            toMarkdown(options);
            expect(options).toEqual({
                html: "<nav>a</nav>b",
                dropElements: ["NAV"],
            });
        });
    });

    describe("invalid arguments", () => {
        it.each([
            { scenario: "undefined", value: undefined, received: "undefined" },
            { scenario: "null", value: null, received: "null" },
            { scenario: "a number", value: 1, received: "1" },
            {
                scenario: "an array",
                value: [],
                received: "an array of length 0",
            },
        ])("throws TypeError for $scenario", ({ value, received }) => {
            expect(() => toMarkdown(value as unknown as string)).toThrow(
                new TypeError(
                    `toMarkdown: expected "html" to be a string or an options object, but received ${received}.`,
                ),
            );
        });

        it("throws TypeError when options.html is not a string", () => {
            expect(() =>
                toMarkdown({ html: 1 } as unknown as { html: string }),
            ).toThrow(
                new TypeError(
                    'toMarkdown: expected "options.html" to be a string, but received 1.',
                ),
            );
        });

        it("throws TypeError when baseURL is not a string", () => {
            expect(() =>
                toMarkdown({ html: "", baseURL: 1 } as unknown as {
                    html: string;
                }),
            ).toThrow(
                new TypeError(
                    'toMarkdown: expected "options.baseURL" to be a string, but received 1.',
                ),
            );
        });

        it.each(["", "/relative", "not a url"])(
            "throws RangeError when baseURL is %j",
            (baseURL) => {
                expect(() => toMarkdown({ html: "", baseURL })).toThrow(
                    new RangeError(
                        `toMarkdown: expected "options.baseURL" to be an absolute URL, but received ${JSON.stringify(baseURL)}.`,
                    ),
                );
            },
        );

        it("throws TypeError when dropElements is not an array", () => {
            expect(() =>
                toMarkdown({ html: "", dropElements: "nav" } as unknown as {
                    html: string;
                }),
            ).toThrow(
                new TypeError(
                    'toMarkdown: expected "options.dropElements" to be an array of element names, but received "nav".',
                ),
            );
        });

        it("throws TypeError naming the index of a non-string element name", () => {
            expect(() =>
                toMarkdown({
                    html: "",
                    dropElements: ["nav", 2],
                } as unknown as { html: string }),
            ).toThrow(
                new TypeError(
                    'toMarkdown: expected "options.dropElements[1]" to be a string, but received 2.',
                ),
            );
        });
    });

    describe("malformed HTML", () => {
        it.each([
            {
                scenario: "an unclosed tag",
                html: "<p>a <b>b",
                expected: "a **b**",
            },
            { scenario: "a stray end tag", html: "a</div>b", expected: "ab" },
            { scenario: "an unclosed comment", html: "a<!-- b", expected: "a" },
            { scenario: "a lone <", html: "a < b", expected: "a < b" },
        ])("converts $scenario without throwing", ({ html, expected }) => {
            expect(toMarkdown(html)).toBe(expected);
        });

        it("handles nesting deeper than the parser limit", () => {
            const html = `${"<div>".repeat(2000)}x${"</div>".repeat(2000)}`;
            expect(toMarkdown(html)).toBe("x");
        });

        it("handles many unclosed inline tags", () => {
            const html = `${"<b>".repeat(100_000)}x`;
            expect(toMarkdown(html)).toBe("**x**");
        });

        it("handles a long run of line breaks", () => {
            expect(toMarkdown(`a${"<br>".repeat(50_000)}b`)).toBe("a\n\nb");
        });
    });
});
