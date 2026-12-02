import fc from "fast-check";
import { parseFragment, serialize } from "parse5";
import type { DefaultTreeAdapterMap } from "parse5";
import { describe, expect, it } from "vitest";
import { createSanitizer, defaultSanitizerConfig } from "../index.js";
import type { SanitizerType } from "../index.js";
import {
    defaultElementsWithout,
    readOracleScheme,
    xssVectorSanitizers,
} from "./xss-safety.test-data.js";
import { xssVectors } from "./xss-vectors.test-data.js";

/*
 * The sanitizer writes output from its own tree, and the existing safety
 * oracle re-parses that output with the same parser. This file is the
 * independent check: parse5, a WHATWG HTML parser, walks the sanitized
 * output and reports any element, attribute, or URL scheme the policy
 * would refuse. Sanitizing the output again must leave it unchanged, and
 * sanitizing parse5's own serialization must stay safe, so a tree
 * parse5 builds differently (implied tbody, foster parenting, <image>
 * as img) cannot become a mutation-XSS path.
 *
 * Input-side tree equality is not required. The package parser has no
 * adoption agency, foster parenting, or implied tbody, and that is
 * documented; safety comes from the output grammar, not matching
 * parse5's input tree.
 */

const propertyParameters = { numRuns: 200, seed: 20_261_130 };

const htmlNamespace = "http://www.w3.org/1999/xhtml";

/**
 * Elements a conforming HTML parser may insert around output this
 * package already wrote, such as `tbody` in `<table><tr>`. They are
 * not attacker-controlled tags. An implied element with attributes, or
 * any other unexpected name, is still reported.
 */
const impliedByHtmlParser = new Set(["tbody", "thead", "tfoot", "colgroup"]);

/** Elements that must never appear, whatever the config says. */
const forbiddenElements = new Set([
    "script",
    "style",
    "iframe",
    "frame",
    "frameset",
    "object",
    "embed",
    "applet",
    "noscript",
    "noembed",
    "noframes",
    "template",
    "svg",
    "math",
    "link",
    "meta",
    "base",
    "form",
    "input",
    "button",
    "select",
    "textarea",
    "option",
    "title",
    "xmp",
    "plaintext",
    "listing",
    "details",
    "video",
    "audio",
    "source",
    "picture",
]);

/** Attributes that must never appear, besides names that start with `on`. */
const forbiddenAttributes = new Set(["style", "srcdoc"]);

/** Attributes that hold a URL, or several in `srcset`. */
const urlAttributes = new Set([
    "action",
    "archive",
    "background",
    "cite",
    "codebase",
    "data",
    "dynsrc",
    "formaction",
    "href",
    "icon",
    "imagesrcset",
    "itemid",
    "itemtype",
    "longdesc",
    "lowsrc",
    "manifest",
    "ping",
    "poster",
    "src",
    "srcset",
    "usemap",
    "xlink:href",
]);

const wrappers: readonly {
    scenario: string;
    wrap: (html: string) => string;
}[] = [
    { scenario: "as written", wrap: (html) => html },
    { scenario: "inside a table", wrap: (html) => `<table>${html}</table>` },
    { scenario: "inside an anchor", wrap: (html) => `<a>${html}</a>` },
    { scenario: "inside a paragraph", wrap: (html) => `<p>${html}</p>` },
    {
        scenario: "after a comment",
        wrap: (html) => `<!-- start -->${html}`,
    },
];

/**
 * Markup that exercises parser differences named in the R&D audit, plus
 * classic mutation-XSS and namespace-confusion shapes, so parse5 walks
 * the same kind of output the harness did.
 */
const parserCorpus: readonly string[] = [
    "<table><tr><td>x</td></tr></table>",
    "<table>text<tr><td>x</td></tr></table>",
    "<select><td>x</td></select>",
    "<image src=https://example.com/x>",
    "<svg><p>x</p></svg>",
    "<svg><foreignObject><p onclick=alert(1)>x</p></foreignObject></svg>",
    "<math><mtext><table><tr><td>x</td></tr></table></mtext></math>",
    '<math><annotation-xml encoding="text/html"><p>x</p></annotation-xml></math>',
    "<noscript><p onclick=alert(1)>x</p></noscript>",
    "<template><script>alert(1)</script></template>",
    "<form><p>x</p></form>",
    "\r\n<p>x</p>",
    "<plaintext>x</p>",
    "<xmp><img src=x onerror=alert(1)></xmp>",
    "<iframe src=javascript:alert(1)></iframe>",
    '<a href="javascript:alert(1)">x</a>',
    '<img src=x srcset="javascript:alert(1)">',
    '<a href="#/route">x</a>',
    '<img usemap="#/route">',
    "<!-- <script>alert(1)</script> -->",
    "<!--[if IE]><script>alert(1)</script><![endif]-->",
    '<p title="javascript:alert(1)">x</p>',
    "<div><table><b>x</b></table></div>",
    "<p><b><i></p>x",
    "<a><table><a>x</a></table></a>",
    "<style><img src=x onerror=alert(1)></style>",
    "<listing><script>alert(1)</script></listing>",
    '<a href="  javascript:alert(1)">x</a>',
    "<img src=java\tscript:alert(1)>",
    '<a href="https://example.com/" target=_blank>x</a>',
    '<p id="cookie">x</p>',
    "<table><caption>x</caption><tr><td>y</td></tr></table>",
    "<col><tr><td>x</td></tr>",
    "<svg><style><a id='</style><img src=x onerror=alert(1)>'></style></svg>",
];

const dangerousTags = [
    "script",
    "style",
    "iframe",
    "object",
    "embed",
    "svg",
    "math",
    "template",
    "noscript",
    "textarea",
    "title",
    "xmp",
    "plaintext",
    "form",
    "select",
    "foreignObject",
    "annotation-xml",
];
const safeTags = [
    "p",
    "div",
    "span",
    "a",
    "b",
    "table",
    "tr",
    "td",
    "img",
    "pre",
];
const urlValues = [
    "javascript:alert(1)",
    "  javascript:alert(1)",
    "java\tscript:alert(1)",
    "vbscript:msgbox(1)",
    "data:text/html,<script>alert(1)</script>",
    "https://example.com/",
    "/relative/path",
    "#fragment",
    "#/route",
    "#:~:text=foo",
    "a.png 1x,javascript:alert(1) 2x",
];

const attributeArbitrary = fc
    .tuple(
        fc.constantFrom(
            "href",
            "src",
            "srcset",
            "ping",
            "usemap",
            "style",
            "onclick",
            "id",
            "title",
        ),
        fc.constantFrom(...urlValues),
    )
    .map(([name, value]) => ` ${name}="${value}"`);

const { markup: markupArbitrary } = fc.letrec<{
    markup: string;
    piece: string;
}>((tie) => ({
    piece: fc.oneof(
        {
            weight: 2,
            arbitrary: fc.constantFrom("x", "&lt;", "<!-- c -->", "<"),
        },
        {
            weight: 5,
            arbitrary: fc
                .tuple(
                    fc.constantFrom(...dangerousTags, ...safeTags, ...safeTags),
                    fc.array(attributeArbitrary, { maxLength: 3 }),
                    fc.array(tie("piece"), { maxLength: 3 }),
                    fc.constantFrom("closed", "open", "selfclosed"),
                )
                .map(([name, attributes, children, kind]) =>
                    kind === "selfclosed"
                        ? `<${name}${attributes.join("")}/>`
                        : `<${name}${attributes.join("")}>${children.join("")}${kind === "closed" ? `</${name}>` : ""}`,
                ),
        },
    ),
    markup: fc
        .array(tie("piece"), { maxLength: 5 })
        .map((pieces) => pieces.join("")),
}));

/**
 * Returns every URL-like piece of a URL attribute, independently of the
 * sanitizer's own splitter.
 */
function readOracleURLAttributeValues(name: string, value: string): string[] {
    if (name === "srcset" || name === "imagesrcset") {
        return value.split(/[\t\n\f\r ,]+/u).filter((token) => token !== "");
    }
    if (name === "archive" || name === "itemtype" || name === "ping") {
        return value.split(/[\t\n\f\r ]+/u).filter((token) => token !== "");
    }
    return [value];
}

/** Whether `rel` includes both tokens the sanitizer forces when `target` is kept. */
function relHasNoopenerAndNoreferrer(value: string): boolean {
    const tokens = new Set(
        value
            .split(/[\t\n\f\r ]+/u)
            .filter((token) => token !== "")
            .map((token) => token.toLowerCase()),
    );
    return tokens.has("noopener") && tokens.has("noreferrer");
}

function attributeName(
    attribute: DefaultTreeAdapterMap["element"]["attrs"][number],
): string {
    return attribute.prefix === undefined || attribute.prefix === ""
        ? attribute.name
        : `${attribute.prefix}:${attribute.name}`;
}

function isElement(
    node: DefaultTreeAdapterMap["childNode"],
): node is DefaultTreeAdapterMap["element"] {
    return (
        node.nodeName !== "#text" &&
        node.nodeName !== "#comment" &&
        node.nodeName !== "#documentType"
    );
}

/**
 * Describes the first unsafe thing parse5 finds in sanitized `output`,
 * or returns undefined when the tree holds none.
 */
function findUnsafeParse5Output(
    output: string,
    config: SanitizerType["config"],
): string | undefined {
    const fragment = parseFragment(output, { scriptingEnabled: true });
    return findUnsafeParse5Node(fragment.childNodes, config);
}

function findUnsafeParse5Node(
    nodes: readonly DefaultTreeAdapterMap["childNode"][],
    config: SanitizerType["config"],
): string | undefined {
    const allowedSchemes = new Set(config.allowedURLSchemes);

    for (const node of nodes) {
        if (!isElement(node)) {
            continue;
        }

        const name = node.tagName;
        if (node.namespaceURI !== htmlNamespace) {
            return `foreign-ns ${name}@${node.namespaceURI}`;
        }
        if (forbiddenElements.has(name)) {
            return `element ${name}`;
        }

        const isImplied =
            impliedByHtmlParser.has(name) && node.attrs.length === 0;
        const policy = config.elements.find((entry) => entry.name === name);
        if (policy === undefined && !isImplied) {
            return `element ${name} is not in the config`;
        }

        for (const attribute of node.attrs) {
            const attributeLabel = attributeName(attribute);
            if (
                attribute.name.startsWith("on") ||
                forbiddenAttributes.has(attribute.name)
            ) {
                return `attribute ${attributeLabel}`;
            }
            const isData = attribute.name.startsWith("data-");
            const isForcedRel =
                attribute.name === "rel" &&
                node.attrs.some((entry) => entry.name === "target") &&
                relHasNoopenerAndNoreferrer(attribute.value);
            if (
                policy !== undefined &&
                !policy.attributes.includes(attribute.name) &&
                !(isData && config.dataAttributes === true) &&
                !isForcedRel
            ) {
                return `attribute ${attributeLabel} is not in the config`;
            }
            if (urlAttributes.has(attributeLabel)) {
                for (const url of readOracleURLAttributeValues(
                    attributeLabel,
                    attribute.value,
                )) {
                    const scheme = readOracleScheme(url);
                    if (scheme !== undefined && !allowedSchemes.has(scheme)) {
                        return `${attributeLabel} scheme ${scheme}`;
                    }
                }
            }
        }

        const hasTarget = node.attrs.some(
            (attribute) => attribute.name === "target",
        );
        if (hasTarget) {
            const rel = node.attrs.find(
                (attribute) => attribute.name === "rel",
            );
            if (rel === undefined || !relHasNoopenerAndNoreferrer(rel.value)) {
                return "target without rel=noopener noreferrer";
            }
        }

        const children: DefaultTreeAdapterMap["childNode"][] = [
            ...node.childNodes,
        ];
        if (node.nodeName === "template" && "content" in node) {
            children.push(...node.content.childNodes);
        }
        const unsafeChild = findUnsafeParse5Node(children, config);
        if (unsafeChild !== undefined) {
            return unsafeChild;
        }
    }

    return undefined;
}

/** Checks parse5 safety, idempotence, and a parse5-serialization round trip. */
function expectSafeAndStableUnderParse5(
    sanitizer: SanitizerType,
    html: string,
): void {
    const output = sanitizer.sanitizeHTML(html);
    const { config } = sanitizer;
    expect(findUnsafeParse5Output(output, config)).toBeUndefined();
    expect(sanitizer.sanitizeHTML(output)).toBe(output);

    const reserialized = serialize(
        parseFragment(output, { scriptingEnabled: true }),
    );
    const resanitized = sanitizer.sanitizeHTML(reserialized);
    expect(findUnsafeParse5Output(resanitized, config)).toBeUndefined();
    expect(sanitizer.sanitizeHTML(resanitized)).toBe(resanitized);
}

const namedSanitizers = Object.values(xssVectorSanitizers);

describe("parse5 differential safety", () => {
    describe("the parse5 oracle", () => {
        it.each([
            { scenario: "a script element", output: "<script>x</script>" },
            { scenario: "an event handler", output: '<b onclick="x">y</b>' },
            { scenario: "a style attribute", output: '<b style="x">y</b>' },
            {
                scenario: "a javascript URL",
                output: '<a href="javascript:x">y</a>',
            },
            {
                scenario: "a spaced javascript URL",
                output: '<a href="\tjava\nscript:x">y</a>',
            },
            {
                scenario: "a data URL in srcset",
                output: '<img srcset="a.png 1x, data:x 2x">',
            },
            {
                scenario: "a javascript URL after a descriptor comma",
                output: '<img srcset="a.png 1x,javascript:x 2x">',
            },
            {
                scenario: "a javascript URL later in ping",
                output: '<a ping="https://ok.example/ javascript:x">x</a>',
            },
            { scenario: "an svg element", output: "<svg></svg>" },
            {
                scenario: "a math element",
                output: "<math><mtext>x</mtext></math>",
            },
            {
                scenario: "a target without noopener",
                output: '<a href="https://example.com/" target="w">x</a>',
            },
        ])("flags $scenario", ({ output }) => {
            expect(
                findUnsafeParse5Output(
                    output,
                    xssVectorSanitizers.default.config,
                ),
            ).toBeDefined();
        });

        it("flags an element or attribute outside the config", () => {
            const { config } = xssVectorSanitizers.default;
            expect(findUnsafeParse5Output("<marquee>x</marquee>", config)).toBe(
                "element marquee is not in the config",
            );
            expect(findUnsafeParse5Output('<p class="x">y</p>', config)).toBe(
                "attribute class is not in the config",
            );
            expect(
                findUnsafeParse5Output('<a href="tel:1">y</a>', config),
            ).toBe("href scheme tel");
        });

        it("accepts an implied tbody and a forced rel", () => {
            const { config } = xssVectorSanitizers.default;
            expect(
                findUnsafeParse5Output(
                    "<table><tr><td>x</td></tr></table>",
                    config,
                ),
            ).toBeUndefined();
            expect(
                findUnsafeParse5Output(
                    '<a href="https://example.com/" target="w" rel="noopener noreferrer">x</a>',
                    xssVectorSanitizers.targetNoRel.config,
                ),
            ).toBeUndefined();
        });

        it("accepts markup inside a comment and otherwise safe output", () => {
            const { config } = xssVectorSanitizers.comments;
            expect(
                findUnsafeParse5Output(
                    "<!-- <script>x</script> --><p>y</p>",
                    config,
                ),
            ).toBeUndefined();
            expect(
                findUnsafeParse5Output(
                    '<p title="a &lt; b">x</p><a href="https://example.com/">y</a><img src="/a.png">',
                    xssVectorSanitizers.default.config,
                ),
            ).toBeUndefined();
        });
    });

    describe("the documented corpus", () => {
        it.each(
            parserCorpus.flatMap((input) =>
                wrappers.map(({ scenario, wrap }) => ({
                    scenario,
                    input: wrap(input),
                })),
            ),
        )("keeps $scenario $input safe and stable", ({ input }) => {
            expectSafeAndStableUnderParse5(xssVectorSanitizers.default, input);
            expectSafeAndStableUnderParse5(xssVectorSanitizers.comments, input);
        });
    });

    describe("the XSS vector table", () => {
        it.each(xssVectors)(
            "$source: $scenario",
            ({ input, config = "default" }) => {
                expectSafeAndStableUnderParse5(
                    xssVectorSanitizers[config],
                    input,
                );
            },
        );
    });

    describe("generated markup", () => {
        it("is safe and stable for every named sanitizer", () => {
            fc.assert(
                fc.property(
                    markupArbitrary,
                    fc.constantFrom(...namedSanitizers),
                    (html, sanitizer) => {
                        expectSafeAndStableUnderParse5(sanitizer, html);
                    },
                ),
                propertyParameters,
            );
        });

        it("stays safe and stable after unwrapping", () => {
            const unwrapping = createSanitizer({
                ...defaultSanitizerConfig,
                elements: defaultElementsWithout([
                    "div",
                    "span",
                    "li",
                    "p",
                    "a",
                ]),
                replaceWithChildrenElements: ["div", "span", "li", "p", "a"],
            });
            fc.assert(
                fc.property(markupArbitrary, (html) => {
                    expectSafeAndStableUnderParse5(unwrapping, html);
                }),
                propertyParameters,
            );
        });
    });
});
