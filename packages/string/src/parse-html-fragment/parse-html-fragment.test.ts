import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { parseHTMLFragment, tokenizeHTML } from "../html-parser.js";
import type { HTMLFragmentType, HTMLNodeType } from "../html-parser.js";

const propertyParameters = { numRuns: 300, seed: 20_261_130 };

/** Milliseconds one adversarial input may take. */
const adversarialTimeLimit = 30_000;

/**
 * The tree as compact text: `name(children)` for elements, `"text"` for
 * text, and `<!--data-->` for comments, so expected shapes fit on one line.
 */
function describeTree(fragment: HTMLFragmentType): string {
    return fragment.children.map(describeNode).join(" ");
}

function describeNode(node: HTMLNodeType): string {
    if (node.type === "text") return JSON.stringify(node.text);
    if (node.type === "comment") return `<!--${node.data}-->`;

    const attributes = node.attributes
        .map((attribute) => `[${attribute.name}=${attribute.value}]`)
        .join("");
    const children = node.children.map(describeNode).join(" ");

    return `${node.name}${attributes}(${children})`;
}

function describeHTML(html: string): string {
    return describeTree(parseHTMLFragment(html));
}

/** The deepest node, counting an element and its element ancestors. */
function measureDepth(fragment: HTMLFragmentType): number {
    let deepest = 0;
    const pending = fragment.children.map((node) => ({ node, ancestors: 0 }));
    while (pending.length > 0) {
        const { node, ancestors } = pending.pop() as (typeof pending)[number];
        if (node.type !== "element") {
            deepest = Math.max(deepest, ancestors);
            continue;
        }

        deepest = Math.max(deepest, ancestors + 1);
        for (const child of node.children) {
            pending.push({ node: child, ancestors: ancestors + 1 });
        }
    }

    return deepest;
}

/** Text, and comment data between U+0001 marks, in document order. */
function collectLeaves(fragment: HTMLFragmentType): string[] {
    const leaves: string[] = [];
    const pending: HTMLNodeType[] = [...fragment.children].reverse();
    while (pending.length > 0) {
        const node = pending.pop() as HTMLNodeType;
        if (node.type === "text") leaves.push(node.text);
        else if (node.type === "comment")
            leaves.push(`\u0001${node.data}\u0001`);
        else pending.push(...[...node.children].reverse());
    }

    return leaves;
}

const treePieces = [
    "<b>",
    "</b>",
    "<i>",
    "</i>",
    "<p>",
    "</p>",
    "<div>",
    "</div>",
    "<li>",
    "<ul>",
    "</ul>",
    "<td>",
    "<tr>",
    "<table>",
    "</table>",
    "<br>",
    "<img/>",
    "<option>",
    "<dd>",
    "<dt>",
    "<rt>",
    "<ruby>",
    "<!--c-->",
    "<!DOCTYPE html>",
    "<title>",
    "</title>",
    "x",
    "&amp;",
    " ",
];

const treeArbitrary = fc
    .array(fc.constantFrom(...treePieces), { maxLength: 40 })
    .map((pieces) => pieces.join(""));

describe("parseHTMLFragment nodes", () => {
    it("builds elements, attributes, text, and comments in source order", () => {
        expect(parseHTMLFragment('a<b class="x">&amp;</b><!--c-->')).toEqual({
            type: "fragment",
            children: [
                { type: "text", text: "a" },
                {
                    type: "element",
                    name: "b",
                    attributes: [{ name: "class", value: "x" }],
                    children: [{ type: "text", text: "&" }],
                },
                { type: "comment", data: "c" },
            ],
        });
    });

    it.each([
        { html: "", expected: "", scenario: "an empty string" },
        {
            html: "<!DOCTYPE html>a",
            expected: '"a"',
            scenario: "a doctype, which is dropped",
        },
        {
            html: "a</b>c",
            expected: '"ac"',
            scenario:
                "an unmatched end tag, which is ignored and merges the text",
        },
        {
            html: "a</>c",
            expected: '"ac"',
            scenario: "dropped </> markup between text",
        },
        {
            html: "<div>a<b>b<i>c</div>d",
            expected: 'div("a" b("b" i("c"))) "d"',
            scenario: "an end tag that closes the elements inside it",
        },
        {
            html: "<b><i>a</b>c</i>",
            expected: 'b(i("a")) "c"',
            scenario: "misnested tags without the adoption agency",
        },
        {
            html: "<div/>a",
            expected: 'div("a")',
            scenario: "a self-closing flag on an element that is not void",
        },
        {
            html: "<title><b></title>",
            expected: 'title("<b>")',
            scenario: "RCDATA content as text",
        },
        {
            html: "<svg><title><b></b></title></svg>",
            expected: 'svg(title("<b></b>"))',
            scenario: "SVG parsed as ordinary elements",
        },
    ])("handles $scenario", ({ html, expected }) => {
        expect(describeHTML(html)).toBe(expected);
    });

    it.each(
        "area base basefont bgsound br col embed frame hr img input keygen link meta param source track wbr"
            .split(" ")
            .map((name) => ({ name })),
    )("gives the void element $name no children", ({ name }) => {
        expect(describeHTML(`<${name}>a</${name}>b`)).toBe(`${name}() "ab"`);
    });
});

describe("parseHTMLFragment implied end tags", () => {
    it.each([
        {
            html: "<p>a<p>b",
            expected: 'p("a") p("b")',
            scenario: "p closes an open p",
        },
        {
            html: "<p>a<div>b</div>",
            expected: 'p("a") div("b")',
            scenario: "a block start tag closes p",
        },
        {
            html: "<p>a<b>b<h1>c",
            expected: 'p("a" b("b")) h1("c")',
            scenario: "a heading closes p through inline elements",
        },
        {
            html: "<p><button><div>a",
            expected: 'p(button(div("a")))',
            scenario: "a button scope keeps p open",
        },
        {
            html: "<p><table><p>a",
            expected: 'p() table(p("a"))',
            scenario: "table closes p",
        },
        {
            html: "<p>a<span>b",
            expected: 'p("a" span("b"))',
            scenario: "an inline start tag keeps p open",
        },
        {
            html: "<ul><li>a<li>b</ul>",
            expected: 'ul(li("a") li("b"))',
            scenario: "li closes an open li",
        },
        {
            html: "<li><div><li>",
            expected: "li(div()) li()",
            scenario: "li closes li through div",
        },
        {
            html: "<li><p>a<li>",
            expected: 'li(p("a")) li()',
            scenario: "li closes li through p",
        },
        {
            html: "<li><ul><li>a",
            expected: 'li(ul(li("a")))',
            scenario: "a nested list keeps the outer li open",
        },
        {
            html: "<li><section><li>",
            expected: "li(section(li()))",
            scenario: "a special element keeps li open",
        },
        {
            html: "<dl><dt>a<dd>b<dt>c</dl>",
            expected: 'dl(dt("a") dd("b") dt("c"))',
            scenario: "dt and dd close each other",
        },
        {
            html: "<dd><div><dt>",
            expected: "dd(div()) dt()",
            scenario: "dt closes dd through div",
        },
        {
            html: "<select><option>a<option>b</select>",
            expected: 'select(option("a") option("b"))',
            scenario: "option closes option",
        },
        {
            html: "<optgroup><option>a<optgroup>b",
            expected: 'optgroup(option("a")) optgroup("b")',
            scenario: "optgroup closes option and optgroup",
        },
        {
            html: "<table><tr><td>1<td>2<tr><th>3</table>",
            expected: 'table(tr(td("1") td("2")) tr(th("3")))',
            scenario: "tr, td, and th close their siblings",
        },
        {
            html: "<table><thead><tr><th>a<tbody><tr><td>b<tfoot><tr><td>c</table>",
            expected:
                'table(thead(tr(th("a"))) tbody(tr(td("b"))) tfoot(tr(td("c"))))',
            scenario: "table sections close each other",
        },
        {
            html: "<td><table><td>a</table>b",
            expected: 'td(table(td("a")) "b")',
            scenario: "a nested table keeps the outer cell open",
        },
        {
            html: "<tr><td><table><tr>",
            expected: "tr(td(table(tr())))",
            scenario: "a nested table keeps the outer row open",
        },
        {
            html: "<ruby>a<rt>b<rp>c<rt>d</ruby>",
            expected: 'ruby("a" rt("b") rp("c") rt("d"))',
            scenario: "rt and rp close each other inside ruby",
        },
        {
            html: "<ruby><rb>a<rtc>b<rb>c</ruby>",
            expected: 'ruby(rb("a") rtc("b") rb("c"))',
            scenario: "rb closes rtc inside ruby",
        },
        {
            html: "<ruby><rtc><rt>a<rp>b",
            expected: 'ruby(rtc(rt("a") rp("b")))',
            scenario: "rt and rp keep rtc open",
        },
        {
            html: "<rt>a<rt>b",
            expected: 'rt("a" rt("b"))',
            scenario: "rt outside ruby stays open",
        },
        {
            html: "<ruby><table><rt>a",
            expected: 'ruby(table(rt("a")))',
            scenario: "a table scope hides ruby",
        },
        {
            html: "<h1>a<h2>b",
            expected: 'h1("a") h2("b")',
            scenario: "a heading closes an open heading",
        },
        {
            html: "<h1><b>a<h2>b",
            expected: 'h1(b("a" h2("b")))',
            scenario: "a heading closes only the current heading",
        },
    ])("handles $scenario", ({ html, expected }) => {
        expect(describeHTML(html)).toBe(expected);
    });
});

describe("parseHTMLFragment maximumDepth", () => {
    it("drops start tags past the depth and keeps their text in the deepest element", () => {
        expect(
            describeTree(
                parseHTMLFragment({
                    value: "<i><b><b>x</b>y</b>z</i>w",
                    maximumDepth: 2,
                }),
            ),
        ).toBe('i(b("xy") "z") "w"');
    });

    it("lets a dropped start tag consume its own end tag, not an ancestor's", () => {
        expect(
            describeTree(
                parseHTMLFragment({
                    value: "<b><b>x</b>y</b>z",
                    maximumDepth: 1,
                }),
            ),
        ).toBe('b("xy") "z"');
    });

    it("forgets dropped start tags once the deepest element closes", () => {
        expect(
            describeTree(
                parseHTMLFragment({
                    value: "<p><b>x<div><b>y</b>",
                    maximumDepth: 1,
                }),
            ),
        ).toBe('p("x") div("y")');
    });

    it("drops a void element past the depth without counting it", () => {
        expect(
            describeTree(
                parseHTMLFragment({ value: "<b><br>x</b>y", maximumDepth: 1 }),
            ),
        ).toBe('b("x") "y"');
    });

    it("keeps the default depth of 512 for 100k unclosed tags", () => {
        const fragment = parseHTMLFragment("<b>".repeat(100_000) + "x");
        expect(measureDepth(fragment)).toBe(512);
    });

    it("accepts the smallest depth of 1", () => {
        expect(
            describeTree(
                parseHTMLFragment({ value: "<b><i>x", maximumDepth: 1 }),
            ),
        ).toBe('b("x")');
    });

    it("accepts an empty options object", () => {
        expect(describeTree(parseHTMLFragment({ value: "<b>x" }))).toBe(
            'b("x")',
        );
    });
});

describe("parseHTMLFragment input", () => {
    it.each([
        { valueOrOptions: undefined, scenario: "undefined" },
        { valueOrOptions: null, scenario: "null" },
        { valueOrOptions: 1, scenario: "a number" },
        { valueOrOptions: ["<b>"], scenario: "an array" },
        {
            valueOrOptions: { value: 1 },
            scenario: "an options object whose value is not a string",
        },
        { valueOrOptions: {}, scenario: "an options object without a value" },
    ])("returns undefined for $scenario", ({ valueOrOptions }) => {
        expect(parseHTMLFragment(valueOrOptions as never)).toBeUndefined();
    });

    it("reads the same tree from a bare string and from an options object", () => {
        expect(parseHTMLFragment({ value: "<b>x" })).toEqual(
            parseHTMLFragment("<b>x"),
        );
    });

    it.each([
        {
            maximumDepth: "2",
            error: new TypeError(
                'parseHTMLFragment: expected "maximumDepth" to be a number, but received "2".',
            ),
        },
        {
            maximumDepth: null,
            error: new TypeError(
                'parseHTMLFragment: expected "maximumDepth" to be a number, but received null.',
            ),
        },
        {
            maximumDepth: 0,
            error: new RangeError(
                'parseHTMLFragment: expected "maximumDepth" to be at least 1, but received 0.',
            ),
        },
        {
            maximumDepth: -1,
            error: new RangeError(
                'parseHTMLFragment: expected "maximumDepth" to be at least 1, but received -1.',
            ),
        },
        {
            maximumDepth: 1.5,
            error: new RangeError(
                'parseHTMLFragment: expected "maximumDepth" to be an integer, but received 1.5.',
            ),
        },
        {
            maximumDepth: Number.NaN,
            error: new RangeError(
                'parseHTMLFragment: expected "maximumDepth" to be a finite number, but received NaN.',
            ),
        },
        {
            maximumDepth: Number.POSITIVE_INFINITY,
            error: new RangeError(
                'parseHTMLFragment: expected "maximumDepth" to be a finite number, but received Infinity.',
            ),
        },
    ])("throws $error", ({ maximumDepth, error }) => {
        expect(() =>
            parseHTMLFragment({ value: "<b>", maximumDepth } as never),
        ).toThrow(error);
    });

    it("checks maximumDepth even when value is not a string", () => {
        expect(() =>
            parseHTMLFragment({ value: 1, maximumDepth: 0 } as never),
        ).toThrow(RangeError);
    });

    it("does not change the attribute objects of the tokens between calls", () => {
        const first = parseHTMLFragment('<a href="x">');
        const second = parseHTMLFragment('<a href="x">');
        expect(first).toEqual(second);
        expect(first.children[0]).not.toBe(second.children[0]);
    });
});

describe("parseHTMLFragment adversarial input", () => {
    it.each([
        {
            html: "<div>".repeat(100_000),
            scenario: "100k unclosed block elements",
        },
        {
            html: "<i>".repeat(600) + "</x>".repeat(100_000),
            scenario: "100k unmatched end tags under deep nesting",
        },
        {
            html: "<ul>" + "<li><section>".repeat(50_000),
            scenario: "50k nested list items",
        },
        {
            html: "<b>".repeat(100_000) + "</i>".repeat(100_000),
            scenario: "unmatched end tags after dropped start tags",
        },
    ])(
        "builds $scenario in linear time",
        ({ html }) => {
            const started = performance.now();
            const fragment = parseHTMLFragment(html);

            expect(measureDepth(fragment)).toBeLessThanOrEqual(512);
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

describe("parseHTMLFragment properties", () => {
    it("never throws for any string", () => {
        fc.assert(
            fc.property(
                fc.oneof(fc.string({ unit: "binary" }), treeArbitrary),
                (html) => {
                    expect(() => parseHTMLFragment(html)).not.toThrow();
                },
            ),
            propertyParameters,
        );
    });

    it("never builds a node deeper than maximumDepth", () => {
        fc.assert(
            fc.property(
                treeArbitrary,
                fc.integer({ min: 1, max: 6 }),
                (html, maximumDepth) => {
                    expect(
                        measureDepth(
                            parseHTMLFragment({ value: html, maximumDepth }),
                        ),
                    ).toBeLessThanOrEqual(maximumDepth);
                },
            ),
            propertyParameters,
        );
    });

    it("keeps every text and comment token in document order", () => {
        fc.assert(
            fc.property(
                treeArbitrary,
                fc.integer({ min: 1, max: 6 }),
                (html, maximumDepth) => {
                    const tokenLeaves = [...tokenizeHTML(html)].flatMap(
                        (token) => {
                            if (token.type === "text") return [token.text];
                            if (token.type === "comment")
                                return [`\u0001${token.data}\u0001`];
                            return [];
                        },
                    );
                    const treeLeaves = collectLeaves(
                        parseHTMLFragment({ value: html, maximumDepth }),
                    );

                    expect(treeLeaves.join("")).toBe(tokenLeaves.join(""));
                },
            ),
            propertyParameters,
        );
    });

    it("never leaves two text nodes next to each other", () => {
        fc.assert(
            fc.property(treeArbitrary, (html) => {
                const pending: HTMLNodeType[][] = [
                    parseHTMLFragment(html).children,
                ];
                while (pending.length > 0) {
                    const children = pending.pop() as HTMLNodeType[];
                    for (let index = 0; index < children.length; index += 1) {
                        const node = children[index] as HTMLNodeType;
                        if (node.type === "element")
                            pending.push(node.children);
                        if (node.type === "text") {
                            expect(children[index + 1]?.type).not.toBe("text");
                        }
                    }
                }
            }),
            propertyParameters,
        );
    });
});

describe("parseHTMLFragment guide examples", () => {
    it("returns the trees shown in the guide", () => {
        expect(describeHTML('<ul><li>One<li><a href="/two">Two</a></ul>')).toBe(
            'ul(li("One") li(a[href=/two]("Two")))',
        );
        expect(
            describeTree(
                parseHTMLFragment({
                    value: "<b><b>deep</b></b>",
                    maximumDepth: 1,
                }),
            ),
        ).toBe('b("deep")');
        expect(parseHTMLFragment("<p>a<p>b").children).toHaveLength(2);
    });
});
