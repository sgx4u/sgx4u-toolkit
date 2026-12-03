import { estimateTokenCount } from "@sgx4u/chunk";
import { describe, expect, it } from "vitest";

import { toMarkdown } from "../index.js";

/** The result of a conversion that applied no budget. */
function untrimmed(markdown: string, estimatedTokens?: number) {
    return {
        markdown,
        truncated: false,
        omittedBlocks: 0,
        estimatedTokens: estimatedTokens ?? estimateTokenCount(markdown),
    };
}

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
                scenario: "a paragraph of only a no-break space",
                html: "<p>&nbsp;</p><p>x</p>",
                expected: "x",
            },
            {
                scenario: "a paragraph of only zero-width characters",
                html: "<p>&#8203;&#8205;&#65279;</p><p>x</p>",
                expected: "x",
            },
            {
                scenario: "a heading of only a no-break space",
                html: "<h2>&nbsp;</h2><p>x</p>",
                expected: "x",
            },
            {
                scenario: "a quote of only a no-break space",
                html: "<blockquote><p>&nbsp;</p></blockquote>",
                expected: "",
            },
            {
                scenario: "a no-break space next to a word, kept",
                html: "<p>&nbsp;a</p>",
                expected: "\u00A0a",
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
            expect(toMarkdown("<pre>a<script>x</script>b</pre>")).toBe(
                "```\nab\n```",
            );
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

        it.each([
            {
                scenario: "two b elements",
                html: "<p><b>a</b><b>b</b></p>",
                expected: "**ab**",
            },
            {
                scenario: "strong and b",
                html: "<p><b>a</b><strong>b</strong></p>",
                expected: "**ab**",
            },
            {
                scenario: "three emphasis elements",
                html: "<p><i>a</i><em>b</em><i>c</i></p>",
                expected: "*abc*",
            },
            {
                scenario: "del and s",
                html: "<p><del>a</del><s>b</s></p>",
                expected: "~~ab~~",
            },
            {
                scenario: "code and kbd",
                html: "<p><code>a</code><kbd>b</kbd></p>",
                expected: "`ab`",
            },
            {
                scenario: "formatting nested in joined formatting",
                html: "<p><b><i>a</i></b><b><i>b</i></b></p>",
                expected: "***ab***",
            },
            {
                scenario: "a comment between them",
                html: "<p><b>a</b><!-- c --><b>b</b></p>",
                expected: "**ab**",
            },
            {
                scenario: "a removed element between them",
                html: "<p><b>a</b><script>x</script><b>b</b></p>",
                expected: "**ab**",
            },
        ])(
            "joins neighbouring marks into one run for $scenario",
            ({ html, expected }) => {
                expect(toMarkdown(html)).toBe(expected);
            },
        );

        it.each([
            {
                scenario: "a space between them",
                html: "<p><b>a</b> <b>b</b></p>",
                expected: "**a** **b**",
            },
            {
                scenario: "different marks",
                html: "<p><b>a</b><i>b</i></p>",
                expected: "**a***b*",
            },
            {
                scenario: "a link between them",
                html: '<p><b>a</b><a href="/x">l</a><b>b</b></p>',
                expected: "**a**[l](/x)**b**",
            },
        ])("keeps marks apart for $scenario", ({ html, expected }) => {
            expect(toMarkdown(html)).toBe(expected);
        });

        it("does not change the parsed tree when it joins marks", () => {
            const html = "<p><b>a</b><b>b</b></p>";
            expect(toMarkdown(html)).toBe(toMarkdown(html));
            expect(toMarkdown({ html, dropElements: ["b"] }).markdown).toBe("");
        });

        it("joins a long run of marks in linear time", () => {
            expect(toMarkdown("<b>x</b>".repeat(20_000))).toBe(
                `**${"x".repeat(20_000)}**`,
            );
        });

        it.each([
            {
                scenario: "a no-break space before the closing delimiter",
                html: "<strong>Note:&nbsp;</strong>text",
                expected: "**Note:**\u00A0text",
            },
            {
                scenario: "a no-break space after the opening delimiter",
                html: "a<b>&nbsp;x</b>",
                expected: "a\u00A0**x**",
            },
            {
                scenario: "an ideographic space and an em space",
                html: "<i>\u3000x\u2003</i>y",
                expected: "\u3000*x*\u2003y",
            },
            {
                scenario: "a link with no-break spaces around its text",
                html: '<a href="/x">&nbsp;x&nbsp;</a>',
                expected: "\u00A0[x](/x)\u00A0",
            },
            {
                scenario: "formatting around a no-break space only",
                html: "a<b>&nbsp;</b>b",
                expected: "a\u00A0b",
            },
        ])("keeps $scenario outside the delimiters", ({ html, expected }) => {
            expect(toMarkdown(html)).toBe(expected);
        });

        it.each([
            {
                scenario: "bold",
                html: "<p><b>a<br><br>b</b></p>",
                expected: "**a**\n\n**b**",
            },
            {
                scenario: "emphasis",
                html: "<p><i>a<br> <br>b</i></p>",
                expected: "*a*\n\n*b*",
            },
            {
                scenario: "a link",
                html: '<p><a href="/x">a<br><br>b</a></p>',
                expected: "[a](/x)\n\n[b](/x)",
            },
            {
                scenario: "a heading",
                html: "<h2><b>a<br><br>b</b></h2>",
                expected: "## **a** **b**",
            },
            {
                scenario: "a table cell",
                html: "<table><tr><td><b>a<br><br>b</b></table>",
                expected: "| **a** **b** |\n| --- |",
            },
            {
                scenario: "a no-break space as the later paragraph",
                html: "<p><b>a<br><br>&nbsp;</b></p>",
                expected: "**a**\n\n\u00A0",
            },
            {
                scenario: "a no-break space as the earlier paragraph",
                html: "<p><b>&nbsp;<br><br>a</b></p>",
                expected: "\u00A0\n\n**a**",
            },
            {
                scenario: "a link with a no-break space as the later paragraph",
                html: '<p><a href="/x">a<br><br>&nbsp;</a></p>',
                expected: "[a](/x)\n\n\u00A0",
            },
            {
                scenario: "one line break, which stays inside",
                html: "<p><b>a<br>b</b></p>",
                expected: "**a\\\nb**",
            },
        ])(
            "writes each paragraph of $scenario with its own delimiters",
            ({ html, expected }) => {
                expect(toMarkdown(html)).toBe(expected);
            },
        );

        it.each([
            {
                scenario: "a colon",
                html: "Price<b>:</b> 5",
                expected: "Price: 5",
            },
            {
                scenario: "a full stop between words",
                html: "a<i>.</i>b",
                expected: "a.b",
            },
            {
                scenario: "an emoji",
                html: "a<b>\u{1F525}</b>b",
                expected: "a\u{1F525}b",
            },
            {
                scenario: "strikethrough of a symbol",
                html: "a<del>*</del>b",
                expected: "a\\*b",
            },
            {
                scenario: "a digit, which carries meaning",
                html: "<b>1</b>",
                expected: "**1**",
            },
            {
                scenario: "letters outside the Latin alphabet",
                html: "<b>\u65E5\u672C</b>",
                expected: "**\u65E5\u672C**",
            },
        ])(
            "writes no formatting around text without a letter or digit for $scenario",
            ({ html, expected }) => {
                expect(toMarkdown(html)).toBe(expected);
            },
        );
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

        it.each([
            {
                scenario: "text that ends in an exclamation mark",
                html: '<p>Hi!<a href="/x">there</a></p>',
                expected: "Hi\\![there](/x)",
            },
            {
                scenario: "an exclamation mark inside a span",
                html: '<p><span>Hi!</span><a href="/x">there</a></p>',
                expected: "Hi\\![there](/x)",
            },
            {
                scenario: "an empty link",
                html: '<p>!<a href="/x"></a></p>',
                expected: "\\![](/x)",
            },
            {
                scenario: "a space before the link",
                html: '<p>Hi! <a href="/x">there</a></p>',
                expected: "Hi! [there](/x)",
            },
            {
                scenario: "bold around the link",
                html: '<p>Hi!<b><a href="/x">there</a></b></p>',
                expected: "Hi!**[there](/x)**",
            },
            {
                scenario: "an image, which does start with an exclamation mark",
                html: '<p>Hi!<img src="/i.png" alt="x"></p>',
                expected: "Hi!![x](/i.png)",
            },
            {
                scenario: "an exclamation mark that is not last",
                html: '<p>Hi!!<a href="/x">there</a>!</p>',
                expected: "Hi!\\![there](/x)!",
            },
        ])(
            "keeps an exclamation mark from making an image for $scenario",
            ({ html, expected }) => {
                expect(toMarkdown(html)).toBe(expected);
            },
        );

        it("escapes a backslash at the end of link text", () => {
            // The space after it is moved out of the link, so the backslash
            // would otherwise escape the closing bracket.
            expect(toMarkdown('<p><a href="/x">a\\ </a>b</p>')).toBe(
                "[a\\\\](/x) b",
            );
        });

        it("writes many links in linear time", () => {
            const links = '<a href="/x">y</a> '.repeat(30_000);
            expect(toMarkdown(links)).toBe("[y](/x) ".repeat(30_000).trim());
        });

        it("resolves relative URLs against baseUrl", () => {
            expect(
                toMarkdown({
                    html: '<a href="../p?q=1">x</a> <img src="i.png" alt="i">',
                    baseUrl: "https://example.com/a/b/",
                }).markdown,
            ).toBe(
                "[x](https://example.com/a/p?q=1) ![i](https://example.com/a/b/i.png)",
            );
        });

        it("keeps a URL the URL parser rejects as written", () => {
            expect(
                toMarkdown({
                    html: '<a href="http://[bad">x</a>',
                    baseUrl: "https://example.com/",
                }).markdown,
            ).toBe("[x](http://[bad)");
        });

        it("keeps URLs as written without baseUrl", () => {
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
            {
                scenario: "a backslash before a space",
                text: "a\\ b",
                expected: "a\\\\ b",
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
            { scenario: "a lone dash", text: "-", expected: "\\-" },
            {
                scenario: "a short dash run, which underlines a heading",
                text: "--",
                expected: "\\--",
            },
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

    describe("lists", () => {
        it.each([
            {
                scenario: "a rule in a dash list item",
                html: "<ul><li><hr></li></ul>",
                expected: "- ***",
            },
            {
                scenario: "a rule and a paragraph in a dash list item",
                html: "<ul><li><hr><p>x</p></li></ul>",
                expected: "- ***\n\n  x",
            },
            {
                scenario: "a rule in a nested dash list item",
                html: "<ul><li><ul><li><hr></li></ul></li></ul>",
                expected: "- - ***",
            },
            {
                scenario: "a rule in an asterisk list item",
                html: "<ul><li>a</li></ul><ul><li><hr></li></ul>",
                expected: "- a\n\n* ---",
            },
            {
                scenario: "a rule in an ordered list item",
                html: "<ol><li><hr></li></ol>",
                expected: "1. ---",
            },
            {
                scenario: "a dash run in a list item",
                html: "<ul><li>--</li></ul>",
                expected: "- \\--",
            },
        ])(
            "keeps $scenario from reading as a thematic break",
            ({ html, expected }) => {
                expect(toMarkdown(html)).toBe(expected);
            },
        );

        it.each([
            {
                scenario: "an unordered list",
                html: "<ul><li>a</li><li>b</li></ul>",
                expected: "- a\n- b",
            },
            {
                scenario: "an ordered list",
                html: "<ol><li>a</li><li>b</li></ol>",
                expected: "1. a\n2. b",
            },
            {
                scenario: "an ordered list with start",
                html: '<ol start="9"><li>a</li><li>b</li></ol>',
                expected: "9. a\n10. b",
            },
            {
                scenario: "start of zero",
                html: '<ol start="0"><li>a</li></ol>',
                expected: "0. a",
            },
            {
                scenario: "a negative start as 1",
                html: '<ol start="-2"><li>a</li></ol>',
                expected: "1. a",
            },
            {
                scenario: "a start above nine digits as 1",
                html: '<ol start="1234567890"><li>a</li></ol>',
                expected: "1. a",
            },
            {
                scenario: "a non-numeric start as 1",
                html: '<ol start="x"><li>a</li></ol>',
                expected: "1. a",
            },
            {
                scenario: "implied li end tags",
                html: "<ul><li>a<li>b</ul>",
                expected: "- a\n- b",
            },
            {
                scenario: "a nested list",
                html: "<ul><li>a<ul><li>b<ol><li>c</li></ol></li></ul></li></ul>",
                expected: "- a\n  - b\n    1. c",
            },
            {
                scenario: "nesting under a wide ordered marker",
                html: '<ol start="10"><li>a<ul><li>b</li></ul></li></ol>',
                expected: "10. a\n    - b",
            },
            {
                scenario: "a list placed directly in a list",
                html: "<ul><li>a</li><ul><li>b</li></ul></ul>",
                expected: "- a\n  - b",
            },
            {
                scenario: "text before the first item",
                html: "<ul>intro<li>a</li></ul>",
                expected: "- intro\n- a",
            },
            {
                scenario: "an empty item",
                html: "<ul><li></li><li>a</li></ul>",
                expected: "-\n- a",
            },
            {
                scenario: "a loose list when an item has two paragraphs",
                html: "<ul><li><p>a</p><p>b</p></li><li>c</li></ul>",
                expected: "- a\n\n  b\n\n- c",
            },
            {
                scenario: "a code block in an item",
                html: "<ul><li>run<pre>x\ny</pre></li></ul>",
                expected: "- run\n\n  ```\n  x\n  y\n  ```",
            },
            {
                scenario: "item text that looks like a list marker",
                html: "<ul><li>- a</li><li>1. b</li></ul>",
                expected: "- \\- a\n- 1\\. b",
            },
            {
                scenario: "a second bullet list with the other marker",
                html: "<ul><li>a</li></ul><ul><li>b</li></ul><ul><li>c</li></ul>",
                expected: "- a\n\n* b\n\n- c",
            },
            {
                scenario: "a second ordered list with the other delimiter",
                html: '<ol><li>a</li></ol><ol start="5"><li>b</li></ol>',
                expected: "1. a\n\n5) b",
            },
            {
                scenario: "a list after other content with the first marker",
                html: "<ul><li>a</li></ul><p>x</p><ul><li>b</li></ul>",
                expected: "- a\n\nx\n\n- b",
            },
            {
                scenario: "an ordered list after a bullet list unchanged",
                html: "<ul><li>a</li></ul><ol><li>b</li></ol>",
                expected: "- a\n\n1. b",
            },
            {
                scenario: "a list after a dropped element still alternating",
                html: "<ul><li>a</li></ul><script>x</script><ul><li>b</li></ul>",
                expected: "- a\n\n* b",
            },
            {
                scenario: "numbers kept within nine digits",
                html: '<ol start="999999999"><li>a</li><li>b</li></ol>',
                expected: "999999998. a\n999999999. b",
            },
            {
                scenario: "a blank line in code does not make the list loose",
                html: "<ul><li><pre>a\n\nb</pre></li><li>c</li></ul>",
                expected: "- ```\n  a\n\n  b\n  ```\n- c",
            },
            {
                scenario: "an empty list as nothing",
                html: "<p>a</p><ul> </ul><p>b</p>",
                expected: "a\n\nb",
            },
            {
                scenario: "an li outside a list as a block",
                html: "<li>a</li><li>b</li>",
                expected: "a\n\nb",
            },
        ])("converts $scenario", ({ html, expected }) => {
            expect(toMarkdown(html)).toBe(expected);
        });
    });

    describe("blockquotes", () => {
        it.each([
            {
                scenario: "a blockquote",
                html: "<blockquote>a</blockquote>",
                expected: "> a",
            },
            {
                scenario: "paragraphs in a blockquote",
                html: "<blockquote><p>a</p><p>b</p></blockquote>",
                expected: "> a\n>\n> b",
            },
            {
                scenario: "a nested blockquote",
                html: "<blockquote>a<blockquote>b</blockquote></blockquote>",
                expected: "> a\n>\n> > b",
            },
            {
                scenario: "a list in a blockquote",
                html: "<blockquote><ul><li>a</li><li>b</li></ul></blockquote>",
                expected: "> - a\n> - b",
            },
            {
                scenario: "a hard break in a blockquote",
                html: "<blockquote>a<br>b</blockquote>",
                expected: "> a\\\n> b",
            },
            {
                scenario: "an empty blockquote as nothing",
                html: "<blockquote> </blockquote>x",
                expected: "x",
            },
        ])("converts $scenario", ({ html, expected }) => {
            expect(toMarkdown(html)).toBe(expected);
        });
    });

    describe("code blocks", () => {
        it.each([
            {
                scenario: "pre",
                html: "<pre>a  b\n  c</pre>",
                expected: "```\na  b\n  c\n```",
            },
            {
                scenario: "the newline after <pre> dropped",
                html: "<pre>\nx\n</pre>",
                expected: "```\nx\n```",
            },
            {
                scenario: "only one leading newline dropped",
                html: "<pre>\n\nx</pre>",
                expected: "```\n\nx\n```",
            },
            {
                scenario: "a language-x class on code",
                html: '<pre><code class="hljs language-ts">x</code></pre>',
                expected: "```ts\nx\n```",
            },
            {
                scenario: "a lang-x class on pre",
                html: '<pre class="lang-py">x</pre>',
                expected: "```py\nx\n```",
            },
            {
                scenario: "a language on code over one on pre",
                html: '<pre class="lang-a"><code class="language-b">x</code></pre>',
                expected: "```b\nx\n```",
            },
            {
                scenario: "a class without a language",
                html: '<pre><code class="hljs">x</code></pre>',
                expected: "```\nx\n```",
            },
            {
                scenario: "several code children without a language",
                html: '<pre><code class="language-a">x</code><code>y</code></pre>',
                expected: "```\nxy\n```",
            },
            {
                scenario: "a language with a backtick dropped",
                html: '<pre class="lang-a`b">x</pre>',
                expected: "```\nx\n```",
            },
            {
                scenario: "a fence longer than the backticks inside",
                html: "<pre>```\nx\n````</pre>",
                expected: "`````\n```\nx\n````\n`````",
            },
            {
                scenario: "markup characters and entities kept as code",
                html: "<pre>&lt;b&gt; *a* # b</pre>",
                expected: "```\n<b> *a* # b\n```",
            },
            {
                scenario: "formatting tags as their text and br as a newline",
                html: "<pre><b>a</b><br>b</pre>",
                expected: "```\na\nb\n```",
            },
            {
                scenario: "an empty pre",
                html: "<pre></pre>",
                expected: "```\n```",
            },
        ])("converts $scenario", ({ html, expected }) => {
            expect(toMarkdown(html)).toBe(expected);
        });
    });

    describe("definition lists", () => {
        it.each([
            {
                scenario: "a term and a description",
                html: "<dl><dt>Term</dt><dd>Meaning</dd></dl>",
                expected: "**Term**\n: Meaning",
            },
            {
                scenario: "several descriptions and groups",
                html: "<dl><dt>A</dt><dd>1</dd><dd>2</dd><dt>B</dt><dt>C</dt><dd>3</dd></dl>",
                expected: "**A**\n: 1\n: 2\n\n**B**\n**C**\n: 3",
            },
            {
                scenario: "a description with two paragraphs",
                html: "<dl><dt>A</dt><dd><p>x</p><p>y</p></dd></dl>",
                expected: "**A**\n: x\n\n  y",
            },
            {
                scenario: "div groups",
                html: "<dl><div><dt>A</dt><dd>1</dd></div><div><dt>B</dt><dd>2</dd></div></dl>",
                expected: "**A**\n: 1\n\n**B**\n: 2",
            },
            {
                scenario: "bold inside a term once",
                html: "<dl><dt><b>A</b> b</dt><dd>1</dd></dl>",
                expected: "**A b**\n: 1",
            },
            {
                scenario: "a description before any term",
                html: "<dl><dd>1</dd><dt>A</dt><dd>2</dd></dl>",
                expected: ": 1\n\n**A**\n: 2",
            },
            {
                scenario: "stray text as a description",
                html: "<dl><dt>A</dt>loose</dl>",
                expected: "**A**\n: loose",
            },
            {
                scenario: "empty terms and descriptions skipped",
                html: "<dl><dt> </dt><dd> </dd><dt>A</dt><dd>1</dd></dl>",
                expected: "**A**\n: 1",
            },
            {
                scenario: "an empty dl as nothing",
                html: "<dl> </dl>x",
                expected: "x",
            },
        ])("converts $scenario", ({ html, expected }) => {
            expect(toMarkdown(html)).toBe(expected);
        });
    });

    describe("tables", () => {
        it.each([
            {
                scenario: "a header row of th cells",
                html: "<table><tr><th>A<th>B<tr><td>1<td>2</table>",
                expected: "| A | B |\n| --- | --- |\n| 1 | 2 |",
            },
            {
                scenario: "the first row as the header when it has no th",
                html: "<table><tr><td>a<td>b<tr><td>1<td>2</table>",
                expected: "| a | b |\n| --- | --- |\n| 1 | 2 |",
            },
            {
                scenario: "a single column",
                html: "<table><tr><td>a<tr><td>b</table>",
                expected: "| a |\n| --- |\n| b |",
            },
            {
                scenario: "thead, tbody, and tfoot in display order",
                html: "<table><tfoot><tr><td>F</tfoot><tbody><tr><td>B</tbody><thead><tr><th>H</thead></table>",
                expected: "| H |\n| --- |\n| B |\n| F |",
            },
            {
                scenario:
                    "the first thead row as the header and later ones as body rows",
                html: "<table><thead><tr><th>H1<tr><th>H2</thead><tbody><tr><td>b</tbody></table>",
                expected: "| H1 |\n| --- |\n| H2 |\n| b |",
            },
            {
                scenario: "an empty thead using the first body row",
                html: "<table><thead></thead><tbody><tr><td>a<td>b</tbody></table>",
                expected: "| a | b |\n| --- | --- |",
            },
            {
                scenario: "cells written without a tr",
                html: "<table><td>a<td>b</table>",
                expected: "| a | b |\n| --- | --- |",
            },
            {
                scenario: "cells without a tr inside a tbody",
                html: "<table><tbody><td>a<td>b</tbody></table>",
                expected: "| a | b |\n| --- | --- |",
            },
            {
                scenario: "implied end tags",
                html: "<table><tr><td>a<td>b<tr><td>c<td>d</table>",
                expected: "| a | b |\n| --- | --- |\n| c | d |",
            },
            {
                scenario:
                    "rows that follow a caption or colgroup in the parser tree",
                html: "<table><caption>Cap<tr><td>x<td>y</table>",
                expected: "Cap\n\n| x | y |\n| --- | --- |",
            },
            {
                scenario: "a colgroup before the rows",
                html: "<table><colgroup><col><col><tr><td>a<td>b</table>",
                expected: "| a | b |\n| --- | --- |",
            },
            {
                scenario: "a body row with fewer cells than the header",
                html: "<table><tr><td>1<td>2<td>3<tr><td>only</table>",
                expected: "| 1 | 2 | 3 |\n| --- | --- | --- |\n| only |",
            },
            {
                scenario: "a header padded to the widest body row",
                html: "<table><tr><td>1<tr><td>a<td>b<td>c</table>",
                expected: "| 1 |  |  |\n| --- | --- | --- |\n| a | b | c |",
            },
            {
                scenario: "empty cells",
                html: "<table><tr><td>a<td></td><td>c</table>",
                expected: "| a |  | c |\n| --- | --- | --- |",
            },
            {
                scenario: "trailing empty cells trimmed from a body row",
                html: "<table><tr><td>a<td>b<tr><td>x<td></td></table>",
                expected: "| a | b |\n| --- | --- |\n| x |",
            },
            {
                scenario: "nothing for a table with no text",
                html: "<p>a</p><table><tr><td></td><td> </td></tr></table><p>b</p>",
                expected: "a\n\nb",
            },
            {
                scenario: "nothing for an empty table or a row without cells",
                html: "<table></table><table><tr></tr></table>",
                expected: "",
            },
            {
                scenario: "align attributes",
                html: "<table><tr><th align=left>A<th align=center>B<th align=right>C<th align=middle>D<th align=justify>E</table>",
                expected:
                    "| A | B | C | D | E |\n| :-- | :-: | --: | :-: | --- |",
            },
            {
                scenario:
                    "text-align in style, case-insensitively and with !important",
                html: "<table><tr><th style='color:red; TEXT-ALIGN: Right !important'>A<th style='text-align:center'>B</table>",
                expected: "| A | B |\n| --: | :-: |",
            },
            {
                scenario: "the last valid text-align declaration",
                html: "<table><tr><th style='text-align:left;text-align:bogus'>A<th style='text-align:left;text-align:right'>B</table>",
                expected: "| A | B |\n| :-- | --: |",
            },
            {
                scenario: "style over the align attribute",
                html: "<table><tr><th align=left style='text-align:right'>A</table>",
                expected: "| A |\n| --: |",
            },
            {
                scenario:
                    "alignment taken from the first cell in a column that has one",
                html: "<table><tr><td>a<td>b<tr><td>1<td align=right>2</table>",
                expected: "| a | b |\n| --- | --: |\n| 1 | 2 |",
            },
            {
                scenario:
                    "a style that only mentions text-align in another property",
                html: "<table><tr><th style='x-text-align:right'>A</table>",
                expected: "| A |\n| --- |",
            },
            {
                scenario: "a pipe in text",
                html: "<table><tr><td>a|b</table>",
                expected: "| a\\|b |\n| --- |",
            },
            {
                scenario: "a pipe in a code span",
                html: "<table><tr><td><code>p|q</code></table>",
                expected: "| `p\\|q` |\n| --- |",
            },
            {
                scenario: "a pipe in a link destination and title",
                html: "<table><tr><td><a href='/a|b' title='t|u'>l</a></table>",
                expected: '| [l](/a\\|b "t\\|u") |\n| --- |',
            },
            {
                scenario: "a backslash before a pipe",
                html: "<table><tr><td>\\|</table>",
                expected: "| \\\\\\| |\n| --- |",
            },
            {
                scenario: "a trailing backslash",
                html: "<table><tr><td>a\\<td>b</table>",
                expected: "| a\\\\ | b |\n| --- | --- |",
            },
            {
                scenario: "inline formatting in cells",
                html: "<table><tr><td><b> x </b><td><i>y</i><td><del>z</del><td><img src='i.png' alt='A'></table>",
                expected:
                    "| **x** | *y* | ~~z~~ | ![A](i.png) |\n| --- | --- | --- | --- |",
            },
            {
                scenario: "list-marker text in a cell left alone",
                html: "<table><tr><td>- a<td># b<td>1. c<td>> d</table>",
                expected:
                    "| - a | # b | 1. c | > d |\n| --- | --- | --- | --- |",
            },
            {
                scenario: "paragraphs and a list in a cell joined with spaces",
                html: "<table><tr><td><p>one</p><p>two</p><ul><li>x</li><li>y</li></ul></table>",
                expected: "| one two x y |\n| --- |",
            },
            {
                scenario: "a br in a cell as a space",
                html: "<table><tr><td>l1<br>l2<br><br>l3</table>",
                expected: "| l1 l2 l3 |\n| --- |",
            },
            {
                scenario: "pre in a cell as a code span",
                html: "<table><tr><td><pre>a\nb</pre></table>",
                expected: "| `a b` |\n| --- |",
            },
            {
                scenario: "a heading and a rule in a cell",
                html: "<table><tr><td><h3>T</h3><hr>x</table>",
                expected: "| T x |\n| --- |",
            },
            {
                scenario: "a nested table in a cell",
                html: "<table><tr><td><table><tr><td>in1<td>in2</table><td>x</table>",
                expected: "| in1 in2 | x |\n| --- | --- |",
            },
            {
                scenario: "a dropped element in a cell",
                html: "<table><tr><td>a<script>x</script>b<style>y</style></table>",
                expected: "| ab |\n| --- |",
            },
            {
                scenario: "colspan as empty slots after the cell",
                html: "<table><tr><th colspan=2>Title<th>U<tr><td>a<td>b<td>c</table>",
                expected:
                    "| Title |  | U |\n| --- | --- | --- |\n| a | b | c |",
            },
            {
                scenario: "colspan 0 and a non-numeric colspan as 1",
                html: "<table><tr><td colspan=0>a<td colspan=x>b</table>",
                expected: "| a | b |\n| --- | --- |",
            },
            {
                scenario: "a leading plus and trailing text in colspan",
                html: "<table><tr><td colspan='+2px'>a<td>b</table>",
                expected: "| a |  | b |\n| --- | --- | --- |",
            },
            {
                scenario: "a negative colspan as 1",
                html: "<table><tr><td colspan=-3>a<td>b</table>",
                expected: "| a | b |\n| --- | --- |",
            },
            {
                scenario: "rowspan as an empty slot in the rows below",
                html: "<table><tr><td rowspan=2>A<td>B<tr><td>C</table>",
                expected: "| A | B |\n| --- | --- |\n|  | C |",
            },
            {
                scenario: "rowspan 0 reaching the end of the section",
                html: "<table><tr><td rowspan=0>A<td>B<tr><td>C<tr><td>D</table>",
                expected: "| A | B |\n| --- | --- |\n|  | C |\n|  | D |",
            },
            {
                scenario: "rowspan clipped at the end of the section",
                html: "<table><thead><tr><th rowspan=2>A<th>B</thead><tbody><tr><td>1<td>2</tbody></table>",
                expected: "| A | B |\n| --- | --- |\n| 1 | 2 |",
            },
            {
                scenario: "rowspan and colspan together",
                html: "<table><tr><td rowspan=2 colspan=2>A<td>B<tr><td>C<tr><td>1<td>2<td>3</table>",
                expected:
                    "| A |  | B |\n| --- | --- | --- |\n|  |  | C |\n| 1 | 2 | 3 |",
            },
            {
                scenario: "rowspan past the last row",
                html: "<table><tr><td rowspan=9>A<td>B</table>",
                expected: "| A | B |\n| --- | --- |",
            },
            {
                scenario: "spans ignored when they would add too many slots",
                html: "<table><tr><td colspan=100>a<tr><td>b</table>",
                expected: "| a |\n| --- |\n| b |",
            },
            {
                scenario: "whitespace and comments between rows and cells",
                html: "<table>\n <!-- c -->\n <tr>\n <!-- c --> <td>a</td> <td>b</td>\n </tr>\n</table>",
                expected: "| a | b |\n| --- | --- |",
            },
            {
                scenario:
                    "an element and spaced text in a row outside its cells",
                html: "<table><tr><div>d</div> <td>x</td> t </tr></table>",
                expected: "d\n\nt\n\n| x |\n| --- |",
            },
            {
                scenario: "an empty caption",
                html: "<table><caption></caption><tr><td>x</td></tr></table>",
                expected: "| x |\n| --- |",
            },
            {
                scenario: "a caption as a paragraph before the table",
                html: "<table><caption>Sales <b>2026</b></caption><tr><td>x</table>",
                expected: "Sales **2026**\n\n| x |\n| --- |",
            },
            {
                scenario: "a caption written before thead",
                html: "<table><caption>C</caption><thead><tr><th>H</thead><tbody><tr><td>b</tbody></table>",
                expected: "C\n\n| H |\n| --- |\n| b |",
            },
            {
                scenario:
                    "text outside the cells as separate paragraphs before the table",
                html: "<table>hi<tr>stray<td>x</td></tr></table>",
                expected: "hi\n\nstray\n\n| x |\n| --- |",
            },
            {
                scenario: "an element outside the cells",
                html: "<table><div>d</div><tr><td>x</table>",
                expected: "d\n\n| x |\n| --- |",
            },
            {
                scenario: "a dropped element directly in the table",
                html: "<table><script>x</script><tr><td>a</table>",
                expected: "| a |\n| --- |",
            },
            {
                scenario: "a table inside a table without a cell",
                html: "<table><table><tr><td>in</table><tr><td>out</table>",
                expected: "| in |\n| --- |\n\n| out |\n| --- |",
            },
            {
                scenario: "two tables in a row",
                html: "<table><tr><td>a<td>b</table><table><tr><td>c</table>",
                expected: "| a | b |\n| --- | --- |\n\n| c |\n| --- |",
            },
            {
                scenario: "text before and after a table",
                html: "<p>a</p><table><tr><td>x</table>b",
                expected: "a\n\n| x |\n| --- |\n\nb",
            },
            {
                scenario: "a table in a list item",
                html: "<ul><li>item<table><tr><th>A<tr><td>1</table></li></ul>",
                expected: "- item\n\n  | A |\n  | --- |\n  | 1 |",
            },
            {
                scenario: "a table in a blockquote",
                html: "<blockquote><table><tr><td>a<td>b</table></blockquote>",
                expected: "> | a | b |\n> | --- | --- |",
            },
            {
                scenario: "a table in a definition list",
                html: "<dl><dt>T<dd><table><tr><td>a</table></dl>",
                expected: "**T**\n: | a |\n  | --- |",
            },
            {
                scenario: "cells outside any table as one paragraph",
                html: "<tr><td>a<td>b</tr>",
                expected: "a b",
            },
        ])("converts $scenario", ({ html, expected }) => {
            expect(toMarkdown(html)).toBe(expected);
        });

        it("keeps the output close to the input size when spans are huge", () => {
            const html = `<table><tr>${"<td colspan=1000>x</td>".repeat(5000)}</tr></table>`;
            const markdown = toMarkdown(html) as string;
            expect(markdown).toBe(
                `| ${"x | ".repeat(4999)}x |\n| ${"--- | ".repeat(4999)}--- |`,
            );
        });

        it("handles a wide row followed by many rows", () => {
            const html = `<table><tr>${"<td rowspan=65534>x</td>".repeat(2000)}</tr>${"<tr><td>y</td></tr>".repeat(2000)}</table>`;
            const lines = (toMarkdown(html) as string).split("\n");
            expect(lines).toHaveLength(2002);
            expect(lines.at(-1)).toBe("| y |");
        });
    });

    describe("the llm preset", () => {
        const convertWithLlm = (html: string): string =>
            toMarkdown({ html, preset: "llm" }).markdown;

        it.each([
            {
                scenario: "a page-level header, nav, aside, and footer removed",
                html: "<header><h1>Site</h1></header><nav><a href='/'>Home</a></nav><aside>ad</aside><p>Body</p><footer>© site</footer>",
                expected: "Body",
            },
            {
                scenario: "a header and footer kept inside an article",
                html: "<article><header><h1>Title</h1></header><p>Body</p><footer>fine print</footer></article>",
                expected: "# Title\n\nBody\n\nfine print",
            },
            {
                scenario: "a header and footer kept inside main and section",
                html: "<main><header>mh</header></main><section><footer>sf</footer></section>",
                expected: "mh\n\nsf",
            },
            {
                scenario:
                    "a footer kept as the attribution of a quote or figure",
                html: "<blockquote><p>q</p><footer>— source</footer></blockquote><figure><footer>caption</footer></figure>",
                expected: "> q\n>\n> — source\n\ncaption",
            },
            {
                scenario: "a page-level footer removed after an article",
                html: "<article><p>a</p></article><footer>legal</footer>",
                expected: "a",
            },
            {
                scenario: "a footer inside a nav removed with the nav",
                html: "<nav><footer>f</footer></nav><p>x</p>",
                expected: "x",
            },
            {
                scenario:
                    "a form, button, and dialog removed with their content",
                html: "<p>a <button>Click</button> b</p><form><p>in form</p></form><dialog open>modal</dialog><p>keep</p>",
                expected: "a b\n\nkeep",
            },
            {
                scenario: "the hidden attribute in any form",
                html: "<p hidden>a</p><div hidden=''>b</div><span hidden=until-found>c</span><p>keep</p>",
                expected: "keep",
            },
            {
                scenario: "aria-hidden true without regard to case or spaces",
                html: "<p aria-hidden='true'>a</p><p aria-hidden=' TRUE '>b</p><p aria-hidden='false'>keep</p><p aria-hidden>bare</p>",
                expected: "keep\n\nbare",
            },
            {
                scenario: "landmark roles for page chrome",
                html: "<div role='navigation'>a</div><div role='Banner other'>b</div><div role='contentinfo'>c</div><div role=complementary>d</div><div role=main>keep</div><div role=''>also</div>",
                expected: "keep\n\nalso",
            },
            {
                scenario:
                    "an empty link, a blank link, and a link around zero-width text",
                html: "<p>x<a href='/1'></a><a href='/2'> </a><a href='/3'>&#8203;&#65279;</a>y</p>",
                expected: "xy",
            },
            {
                scenario: "a link around only a comment",
                html: "<p>x<a href='/1'><!-- c --></a>y</p>",
                expected: "xy",
            },
            {
                scenario: "a link around only a hidden element",
                html: "<p>x<a href='/1'><span hidden>h</span></a>y</p>",
                expected: "xy",
            },
            {
                scenario: "a link around only a dropped inline element",
                html: "<p>x<a href='/1'><button>menu</button></a>y</p>",
                expected: "xy",
            },
            {
                scenario: "a link around an image kept",
                html: "<p><a href='/1'><img src='i.png' alt='A'></a><a href='/2'><img src='j.png'></a></p>",
                expected: "[![A](i.png)](/1)[![](j.png)](/2)",
            },
            {
                scenario: "a link with an empty image removed",
                html: "<p>x<a href='/1'><img alt=''></a>y</p>",
                expected: "xy",
            },
            {
                scenario: "a link that has text kept",
                html: "<p><a href='/1'>read</a></p>",
                expected: "[read](/1)",
            },
            {
                scenario: "a link without href unchanged",
                html: "<p><a name='top'>anchor</a></p>",
                expected: "anchor",
            },
            {
                scenario: "1x1 images removed by attributes",
                html: "<p>a<img src='p.gif' width='1' height='1'>b<img src='q.gif' width=0 height=0 alt='z'>c<img src='r.gif' width=1px height=1PX>d</p>",
                expected: "abcd",
            },
            {
                scenario: "1x1 images removed by style",
                html: "<p>a<img src='p.gif' style='width:1px;height:1px'>b<img src='q.gif' style='width:1px !important; height: 0'>c</p>",
                expected: "abc",
            },
            {
                scenario:
                    "an image kept when only one side is 1 or the size is not a pixel count",
                html: "<p><img src='a.gif' width=1><img src='b.gif' width=2 height=1><img src='c.gif' style='max-width:1px;max-height:1px'><img src='d.gif' width='1%' height='1%'></p>",
                expected: "![](a.gif)![](b.gif)![](c.gif)![](d.gif)",
            },
            {
                scenario: "style over the size attributes",
                html: "<p><img src='a.gif' width=1 height=1 style='width:20px;height:20px'></p>",
                expected: "![](a.gif)",
            },
            {
                scenario: "a tracking pixel inside a link removing the link",
                html: "<p><a href='/a'><img src='https://t.example/p.gif' width=1 height=1></a>after</p>",
                expected: "after",
            },
            {
                scenario: "an inline data image keeping only its alt text",
                html: "<p><img src='data:image/gif;base64,R0lGOD' alt='Logo'>|<img src=' DATA:image/png;base64,AAA'>|<img src='d\tata:x' alt='Tab'></p>",
                expected: "Logo||Tab",
            },
            {
                scenario: "a link around a data image with no alt removed",
                html: "<p>x<a href='/a'><img src='data:image/gif;base64,AAA'></a>y</p>",
                expected: "xy",
            },
            {
                scenario:
                    "a data image with a normal alt inside a link keeping the link",
                html: "<p><a href='/a'><img src='data:image/gif;base64,AAA' alt='Chart'></a></p>",
                expected: "[Chart](/a)",
            },
            {
                scenario:
                    "javascript:, vbscript:, and data: links as plain text",
                html: "<p><a href='javascript:alert(1)'>a</a> <a href=' JavaScript:x'>b</a> <a href='java\tscript:y'>c</a> <a href='\u0001javascript:z'>d</a> <a href='vbscript:x'>e</a> <a href='data:text/html,hi'>f</a></p>",
                expected: "a b c d e f",
            },
            {
                scenario: "links that only mention a scheme later kept",
                html: "<p><a href='/javascript:ok'>g</a> <a href='https://x/?javascript:a'>h</a> <a href='mailto:me@example.com'>m</a></p>",
                expected:
                    "[g](/javascript:ok) [h](https://x/?javascript:a) [m](mailto:me@example.com)",
            },
            {
                scenario: "an empty list item removed",
                html: "<ul><li><a href='/x'></a></li><li>keep</li><li><button>b</button></li></ul>",
                expected: "- keep",
            },
            {
                scenario: "an ordered list renumbered after an empty item",
                html: "<ol><li><button>b</button></li><li>a</li><li>b</li></ol>",
                expected: "1. a\n2. b",
            },
            {
                scenario: "an item with a nested list kept",
                html: "<ul><li><ul><li>x</li></ul></li></ul>",
                expected: "- - x",
            },
            {
                scenario: "a list with only empty items removed",
                html: "<p>a</p><ul><li><button>b</button></li></ul><p>c</p>",
                expected: "a\n\nc",
            },
            {
                scenario: "a table without its chrome",
                html: "<table><tr><th>A<th>B<tr><td><a href='javascript:x'>c</a><td><button>b</button></table><nav><table><tr><td>nav</table></nav>",
                expected: "| A | B |\n| --- | --- |\n| c |",
            },
            {
                scenario: "a hidden row",
                html: "<table><tr><th>A<tr hidden><td>x<tr><td>y</table>",
                expected: "| A |\n| --- |\n| y |",
            },
            {
                scenario: "a hidden cell",
                html: "<table><tr><th>A<th hidden>B<tr><td>1<td hidden>2</table>",
                expected: "| A |\n| --- |\n| 1 |",
            },
            {
                scenario: "a table whose only content is chrome",
                html: "<table><tr><td><nav>n</nav></td></tr></table><p>x</p>",
                expected: "x",
            },
            {
                scenario: "hidden content inside pre and code",
                html: "<pre>a<span hidden>H</span>b</pre><p><code>c<b aria-hidden=true>d</b></code></p>",
                expected: "```\nab\n```\n\n`c`",
            },
            {
                scenario: "a definition list without hidden entries",
                html: "<dl><dt>A<dd hidden>x<dd>y<dt hidden>B<dd>z</dl>",
                expected: "**A**\n: y\n: z",
            },
            {
                scenario: "a blockquote of only chrome",
                html: "<blockquote><nav>n</nav></blockquote><p>x</p>",
                expected: "x",
            },
            {
                scenario: "hidden content next to text in a paragraph",
                html: "<p>a<span hidden>H</span>b</p>",
                expected: "ab",
            },
            {
                scenario: "nested hidden inside kept elements",
                html: "<div><div><p>keep</p><div role='navigation'><p>no</p></div></div></div>",
                expected: "keep",
            },
            {
                scenario: "a script and comment still removed",
                html: "<p>a<script>x</script><!--c-->b</p>",
                expected: "ab",
            },
        ])("converts $scenario", ({ html, expected }) => {
            expect(convertWithLlm(html)).toBe(expected);
        });

        it("leaves everything in with the default preset", () => {
            const html =
                "<nav>n</nav><p hidden>h</p><p>a<a href='javascript:x'>b</a><a href='/e'></a><img src='p.gif' width=1 height=1></p><footer>f</footer>";
            const expected =
                "n\n\nh\n\na[b](javascript:x)[](/e)![](p.gif)\n\nf";

            expect(toMarkdown(html)).toBe(expected);
            expect(toMarkdown({ html, preset: "default" }).markdown).toBe(
                expected,
            );
            expect(
                toMarkdown({
                    html,
                    preset: undefined,
                } as unknown as Parameters<typeof toMarkdown>[0]),
            ).toEqual(untrimmed(expected));
        });

        it("adds dropElements and resolves baseUrl on top of the preset", () => {
            expect(
                toMarkdown({
                    html: "<nav>n</nav><section>s</section><p><a href='/a'>a</a></p>",
                    preset: "llm",
                    dropElements: ["SECTION"],
                    baseUrl: "https://example.com/",
                }),
            ).toEqual(untrimmed("[a](https://example.com/a)"));
        });

        it("decides whether a link is empty after dropElements", () => {
            expect(
                toMarkdown({
                    html: "<p>x<a href='/a'><mark>m</mark></a>y</p>",
                    preset: "llm",
                    dropElements: ["mark"],
                }).markdown,
            ).toBe("xy");
        });

        it("returns an empty string when only chrome is left", () => {
            expect(convertWithLlm("<nav>a</nav><footer>b</footer>")).toBe("");
        });

        it("handles a deep tree and many nodes", () => {
            const nested = `<nav>n</nav>${"<div>".repeat(2000)}x${"</div>".repeat(2000)}`;
            expect(convertWithLlm(nested)).toBe("x");
            expect(
                convertWithLlm(`${"<p hidden>h</p><p>k</p>".repeat(5000)}`),
            ).toBe(Array.from({ length: 5000 }, () => "k").join("\n\n"));
        });
    });

    describe("options object", () => {
        it("returns the Markdown in a result object", () => {
            expect(toMarkdown({ html: "<b>x</b>" })).toEqual(
                untrimmed("**x**"),
            );
        });

        it("accepts explicit undefined for optional fields", () => {
            expect(
                toMarkdown({
                    html: "x",
                    baseUrl: undefined,
                    dropElements: undefined,
                } as unknown as Parameters<typeof toMarkdown>[0]),
            ).toEqual(untrimmed("x"));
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

        it("throws TypeError when baseUrl is not a string", () => {
            expect(() =>
                toMarkdown({ html: "", baseUrl: 1 } as unknown as {
                    html: string;
                }),
            ).toThrow(
                new TypeError(
                    'toMarkdown: expected "options.baseUrl" to be a string, but received 1.',
                ),
            );
        });

        it.each(["", "/relative", "not a url"])(
            "throws RangeError when baseUrl is %j",
            (baseUrl) => {
                expect(() => toMarkdown({ html: "", baseUrl })).toThrow(
                    new RangeError(
                        `toMarkdown: expected "options.baseUrl" to be an absolute URL, but received ${JSON.stringify(baseUrl)}.`,
                    ),
                );
            },
        );

        it.each([
            { preset: 1, received: "1" },
            { preset: null, received: "null" },
            { preset: ["llm"], received: "an array of length 1" },
            { preset: {}, received: "an object" },
            { preset: true, received: "true" },
        ])(
            "throws TypeError when preset is $received",
            ({ preset, received }) => {
                expect(() =>
                    toMarkdown({ html: "", preset } as unknown as {
                        html: string;
                    }),
                ).toThrow(
                    new TypeError(
                        `toMarkdown: expected "options.preset" to be either "default" or "llm", but received ${received}.`,
                    ),
                );
            },
        );

        it.each(["", "LLM", "llm ", "full"])(
            "throws RangeError when preset is %j",
            (preset) => {
                expect(() =>
                    toMarkdown({ html: "", preset } as unknown as {
                        html: string;
                    }),
                ).toThrow(
                    new RangeError(
                        `toMarkdown: expected "options.preset" to be either "default" or "llm", but received ${JSON.stringify(preset)}.`,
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

    describe("token budget", () => {
        const words = "word ".repeat(30);
        const paragraphs = (count: number) =>
            Array.from(
                { length: count },
                (_, index) => `<p>Paragraph ${index}. ${words}</p>`,
            ).join("");
        const codeBlock = (lines: number) =>
            `<pre><code class="language-js">${Array.from(
                { length: lines },
                (_, index) => `line ${index};`,
            ).join("\n")}</code></pre>`;

        it("reports the token count when no budget is set", () => {
            expect(toMarkdown({ html: "<p>hello</p>" })).toEqual({
                markdown: "hello",
                truncated: false,
                omittedBlocks: 0,
                estimatedTokens: estimateTokenCount("hello"),
            });
        });

        it("returns the Markdown unchanged when it fits", () => {
            const html = "<h1>T</h1><p>a b</p>";
            const unbounded = toMarkdown({ html }).markdown;

            expect(toMarkdown({ html, maxTokens: 100 })).toEqual(
                untrimmed(unbounded),
            );
        });

        it("fits when the Markdown is exactly the budget", () => {
            const tokens = estimateTokenCount("hello world");

            expect(
                toMarkdown({ html: "hello world", maxTokens: tokens }),
            ).toEqual(untrimmed("hello world"));
        });

        it("cuts at a block boundary and ends with the default marker", () => {
            const result = toMarkdown({
                html: `<h1>Title</h1>${paragraphs(20)}`,
                maxTokens: 120,
            });

            expect(result.markdown).toMatch(
                /^# Title\n\nParagraph 0\. word[\s\S]*\n\n<!-- truncated: \d+ blocks, ~\d+ tokens omitted -->$/,
            );
            expect(result.truncated).toBe(true);
            expect(result.omittedBlocks).toBeGreaterThan(0);
            expect(result.estimatedTokens).toBe(
                estimateTokenCount(result.markdown),
            );
            expect(result.estimatedTokens).toBeLessThanOrEqual(120);
        });

        it("omits the marker with a null truncationMarker, without trailing blank lines", () => {
            const result = toMarkdown({
                html: `<p>a b c</p><h2>Head</h2>${paragraphs(1)}`,
                maxTokens: 25,
                truncationMarker: null,
            });

            expect(result).toEqual({
                markdown: "a b c",
                truncated: true,
                omittedBlocks: 2,
                estimatedTokens: estimateTokenCount("a b c"),
            });
        });

        it("never ends on a heading whose section was cut", () => {
            expect(
                toMarkdown({
                    html: `<p>a b c</p><h2>Head</h2>${paragraphs(1)}`,
                    maxTokens: 25,
                }),
            ).toEqual({
                markdown:
                    "a b c\n\n<!-- truncated: 2 blocks, ~43 tokens omitted -->",
                truncated: true,
                omittedBlocks: 2,
                estimatedTokens: 14,
            });
        });

        it("writes the marker a truncationMarker function returns", () => {
            const result = toMarkdown({
                html: paragraphs(10),
                maxTokens: 80,
                truncationMarker: (omitted) => `[cut ${omitted.blocks}]`,
            });

            expect(result.truncated).toBe(true);
            expect(
                result.markdown.endsWith(`\n\n[cut ${result.omittedBlocks}]`),
            ).toBe(true);
        });

        it("counts with a custom countTokens", () => {
            const countWords = (text: string) =>
                text.split(/\s+/).filter(Boolean).length;
            const result = toMarkdown({
                html: paragraphs(10),
                maxTokens: 40,
                countTokens: countWords,
                truncationMarker: null,
            });

            expect(result.truncated).toBe(true);
            expect(result.estimatedTokens).toBe(countWords(result.markdown));
            expect(result.estimatedTokens).toBeLessThanOrEqual(40);
        });

        it("measures with countTokens even when no budget is set", () => {
            expect(toMarkdown({ html: "a b c", countTokens: () => 7 })).toEqual(
                untrimmed("a b c", 7),
            );
        });

        it("keeps a table's header and cuts it by rows", () => {
            const rows = Array.from(
                { length: 30 },
                (_, index) => `<tr><td>item ${index}<td>${index}`,
            ).join("");
            const result = toMarkdown({
                html: `<table><tr><th>Name<th>Qty</th></tr>${rows}</table>`,
                maxTokens: 50,
            });

            expect(
                result.markdown.startsWith(
                    "| Name | Qty |\n| --- | --- |\n| item 0 | 0 |",
                ),
            ).toBe(true);
            expect(result.markdown).toContain("| item 7 | 7 |\n<!-- truncated");
            expect(result.markdown).not.toContain("item 30");
            expect(result.truncated).toBe(true);
        });

        it("closes a fenced code block it cuts and honors minimumCodeLines", () => {
            const cut = toMarkdown({ html: codeBlock(40), maxTokens: 40 });
            expect(cut.markdown).toMatch(
                /^```js\nline 0;\n[\s\S]*line 11;\n```\n<!-- truncated/,
            );

            expect(
                toMarkdown({
                    html: `<p>intro</p>${codeBlock(40)}`,
                    maxTokens: 40,
                    minimumCodeLines: 30,
                }).markdown,
            ).toBe("intro\n\n<!-- truncated: 1 blocks, ~90 tokens omitted -->");
        });

        it("trims the output of the llm preset", () => {
            const result = toMarkdown({
                html: `<nav>skip me</nav>${paragraphs(10)}`,
                preset: "llm",
                maxTokens: 60,
            });

            expect(result.markdown).not.toContain("skip me");
            expect(result.truncated).toBe(true);
            expect(result.estimatedTokens).toBeLessThanOrEqual(60);
        });

        it("returns an empty string for empty input with a budget", () => {
            expect(toMarkdown({ html: "", maxTokens: 5 })).toEqual(
                untrimmed("", 0),
            );
        });

        it("returns only the marker when the first block does not fit", () => {
            expect(
                toMarkdown({
                    html: paragraphs(1),
                    maxTokens: 20,
                }),
            ).toEqual({
                markdown: "<!-- truncated: 1 blocks, ~41 tokens omitted -->",
                truncated: true,
                omittedBlocks: 1,
                estimatedTokens: 12,
            });
        });

        it("returns an empty string when nothing fits and there is no marker", () => {
            expect(
                toMarkdown({
                    html: paragraphs(3),
                    maxTokens: 1,
                    truncationMarker: null,
                }),
            ).toEqual({
                markdown: "",
                truncated: true,
                omittedBlocks: 3,
                estimatedTokens: 0,
            });
        });

        it("returns a plain string from the string form", () => {
            expect(toMarkdown(paragraphs(1))).toBe(
                `Paragraph 0. ${words.trim()}`,
            );
        });

        it.each([
            { value: 0, received: "0" },
            { value: -3, received: "-3" },
            { value: 1.5, received: "1.5" },
            { value: Number.NaN, received: "NaN" },
            { value: Number.POSITIVE_INFINITY, received: "Infinity" },
            { value: "9", received: '"9"' },
            { value: null, received: "null" },
        ])(
            "throws RangeError for maxTokens $received",
            ({ value, received }) => {
                expect(() =>
                    toMarkdown({
                        html: "x",
                        maxTokens: value,
                    } as unknown as Parameters<typeof toMarkdown>[0]),
                ).toThrow(
                    new RangeError(
                        `toMarkdown: expected "options.maxTokens" to be a positive integer, but received ${received}.`,
                    ),
                );
            },
        );

        it.each([0, 2.5, "3"])(
            "throws RangeError for minimumCodeLines %j",
            (value) => {
                expect(() =>
                    toMarkdown({
                        html: "x",
                        minimumCodeLines: value,
                    } as unknown as Parameters<typeof toMarkdown>[0]),
                ).toThrow(RangeError);
            },
        );

        it.each([3, "f", null, {}])(
            "throws TypeError for countTokens %j",
            (value) => {
                expect(() =>
                    toMarkdown({
                        html: "x",
                        countTokens: value,
                    } as unknown as Parameters<typeof toMarkdown>[0]),
                ).toThrow(TypeError);
            },
        );

        it("names the offending countTokens option and received value", () => {
            expect(() =>
                toMarkdown({
                    html: "x",
                    countTokens: 3,
                } as unknown as Parameters<typeof toMarkdown>[0]),
            ).toThrow(
                new TypeError(
                    'toMarkdown: expected "options.countTokens" to be a function, but received 3.',
                ),
            );
        });

        it.each([
            { returned: -1, received: "-1" },
            { returned: Number.NaN, received: "NaN" },
            { returned: Number.POSITIVE_INFINITY, received: "Infinity" },
            { returned: "3", received: '"3"' },
        ])(
            "throws RangeError when countTokens returns $received",
            ({ returned, received }) => {
                const countTokens = () => returned as unknown as number;

                for (const maxTokens of [undefined, 5]) {
                    expect(() =>
                        toMarkdown({
                            html: "x",
                            countTokens,
                            ...(maxTokens === undefined ? {} : { maxTokens }),
                        }),
                    ).toThrow(
                        new RangeError(
                            `toMarkdown: expected "countTokens" to return a non-negative finite number, but received ${received}.`,
                        ),
                    );
                }
            },
        );

        it.each(["no", 1, {}])(
            "throws TypeError for truncationMarker %j",
            (value) => {
                expect(() =>
                    toMarkdown({
                        html: "x",
                        truncationMarker: value,
                    } as unknown as Parameters<typeof toMarkdown>[0]),
                ).toThrow(
                    new TypeError(
                        `toMarkdown: expected "options.truncationMarker" to be a function or null, but received ${typeof value === "string" ? '"no"' : value === 1 ? "1" : "an object"}.`,
                    ),
                );
            },
        );

        it("throws RangeError when the marker does not fit in the budget", () => {
            expect(() =>
                toMarkdown({ html: paragraphs(3), maxTokens: 5 }),
            ).toThrow(
                new RangeError(
                    'toMarkdown: expected "truncationMarker" to fit within "maxTokens", but received marker token count 13 and maxTokens 5.',
                ),
            );
        });

        it("throws TypeError when the marker function returns a non-string", () => {
            expect(() =>
                toMarkdown({
                    html: paragraphs(3),
                    maxTokens: 40,
                    truncationMarker: (() => 5) as unknown as () => string,
                }),
            ).toThrow(
                new TypeError(
                    'toMarkdown: expected "truncationMarker" to return a string, but received 5.',
                ),
            );
        });
    });
});
