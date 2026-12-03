import { parseHTMLFragment } from "@sgx4u/string/html-parser";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { createSanitizer, defaultSanitizerConfig } from "../index.js";
import type { SanitizerConfigType, SanitizerType } from "../index.js";
import {
    defaultElementsWithout,
    findUnsafeOutput,
    xssVectorSanitizers,
} from "./xss-safety.test-data.js";
import { xssVectors } from "./xss-vectors.test-data.js";

/*
 * Properties, each over output from a sanitizer and each checked against
 * the oracle in xss-safety.test-data.ts, not the sanitizer's own code:
 * - grammar: HTML built from dangerous and safe tags, attributes, URLs,
 *   comments, raw text, and nesting, run through every named sanitizer
 * - random configs: valid configs drawn at random (elements, attributes,
 *   removals, unwrapping, schemes, comments, data, id and name), then safe
 *   output that uses only what the resolved config keeps
 * - entity encodings: a dangerous URL with each character written as raw,
 *   decimal, or hex (padded, with or without a semicolon), with tabs and
 *   newlines inside, in different case, in every URL attribute
 * - text round trip: text with entities keeps its meaning
 * - vector mutation: every vector with random edits, and pairs of vectors
 *   joined
 * Each property also checks idempotence: sanitizing the output again
 * returns it unchanged.
 */

const propertyParameters = { numRuns: 1000, seed: 20_261_130 };

const sanitizerList = Object.values(xssVectorSanitizers);

/** Checks safety and idempotence of one sanitizer on one input. */
function expectSafeAndStable(sanitizer: SanitizerType, html: string): void {
    const output = sanitizer.sanitizeHTML(html);
    const { config } = sanitizer;
    expect(
        findUnsafeOutput(output, config.allowedURLSchemes, config),
    ).toBeUndefined();
    expect(sanitizer.sanitizeHTML(output)).toBe(output);
}

// ---- grammar ----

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
    "input",
    "button",
    "select",
    "option",
    "link",
    "meta",
    "base",
    "details",
    "video",
    "marquee",
    "foreignObject",
    "annotation-xml",
    "mglyph",
    "mtext",
];
const safeTags = [
    "p",
    "div",
    "span",
    "a",
    "b",
    "i",
    "li",
    "ul",
    "ol",
    "dl",
    "dt",
    "dd",
    "h1",
    "h2",
    "table",
    "tr",
    "td",
    "th",
    "pre",
    "blockquote",
    "img",
    "br",
    "code",
    "section",
    "font",
];
const attributeNames = [
    "href",
    "src",
    "srcset",
    "imagesrcset",
    "ping",
    "longdesc",
    "lowsrc",
    "cite",
    "action",
    "formaction",
    "poster",
    "xlink:href",
    "style",
    "title",
    "class",
    "id",
    "name",
    "onclick",
    "onerror",
    "onload",
    "ONMOUSEOVER",
    "data-x",
    "srcdoc",
    "background",
    "lang",
    "dir",
    "target",
];
const urlValues = [
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "  javascript:alert(1)",
    "java\tscript:alert(1)",
    "java&Tab;script:alert(1)",
    "&#106;avascript:alert(1)",
    "vbscript:msgbox(1)",
    "data:text/html,<script>alert(1)</script>",
    "data:image/svg+xml,<svg onload=alert(1)>",
    "https://example.com/",
    "http://example.com/a?b=1&c=2",
    "mailto:a@example.com",
    "tel:+15550100",
    "ftp://example.com/",
    "/relative/path",
    "#fragment",
    "//example.com/x",
    "",
    "a.png 1x, javascript:alert(1) 2x",
    "a.png 1x,javascript:alert(1) 2x",
    "a.png 1x,data:text/html,x 2x",
    "a.png 1x,\u000Bdata:text/html,x 2x",
    "a.png,javascript:alert(1)",
    "https://example.com/p javascript:alert(1)",
    "a.png 1x,http://example.com/x 2x",
    "a.png 1x, b.png 2x",
    "x`y",
    '"><script>alert(1)</script>',
    "cookie",
    "location",
    "x",
];
const quotes = ['"', "'", ""];

const urlValueArbitrary = fc.oneof(
    { weight: 3, arbitrary: fc.constantFrom(...urlValues) },
    {
        weight: 1,
        arbitrary: fc
            .tuple(fc.constantFrom(...urlValues), fc.constantFrom(...urlValues))
            .map(([first, second]) => `${first},${second}`),
    },
);

const attributeArbitrary = fc
    .tuple(
        fc.constantFrom(...attributeNames),
        urlValueArbitrary,
        fc.constantFrom(...quotes),
        fc.constantFrom(" ", "\n", "/", "\t", "\f", ""),
        fc.constantFrom("=", " = ", "="),
    )
    .map(([name, value, quote, separator, equals]) =>
        // An unquoted value stops at the first space, so keep it whole.
        quote === "" && /[\s"'`<>]/u.test(value)
            ? `${separator || " "}${name}`
            : `${separator || " "}${name}${equals}${quote}${value}${quote}`,
    );

const { markup: markupArbitrary } = fc.letrec<{
    markup: string;
    piece: string;
    tag: string;
}>((tie) => ({
    tag: fc.constantFrom(...dangerousTags, ...safeTags, ...safeTags),
    piece: fc.oneof(
        {
            weight: 3,
            arbitrary: fc.constantFrom(
                "x",
                " ",
                "&amp;",
                "&lt;",
                "&#60;script&#62;",
                "\n",
                "<",
                ">",
                "\u0000",
                "]]>",
                "--!>",
            ),
        },
        {
            weight: 1,
            arbitrary: fc.constantFrom(
                "<!--",
                "-->",
                "<!---->",
                "<!-->",
                "<!--->",
                "<![CDATA[",
                "<?php",
                "<!DOCTYPE html>",
                "</",
            ),
        },
        {
            weight: 6,
            arbitrary: fc
                .tuple(
                    tie("tag"),
                    fc.array(attributeArbitrary, { maxLength: 4 }),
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
    markup: fc.array(tie("piece"), { maxLength: 6 }).map((p) => p.join("")),
}));

describe("XSS property fuzzing", () => {
    describe("grammar", () => {
        it("is safe and idempotent for every named sanitizer", () => {
            fc.assert(
                fc.property(
                    markupArbitrary,
                    fc.constantFrom(...sanitizerList),
                    (html, sanitizer) => {
                        expectSafeAndStable(sanitizer, html);
                    },
                ),
                propertyParameters,
            );
        });

        it("keeps a nested and unclosed tree safe and idempotent after unwrapping", () => {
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
                    expectSafeAndStable(unwrapping, html);
                }),
                propertyParameters,
            );
        });
    });

    describe("random configs", () => {
        const keptNames = defaultElementsWithout([]).map((entry) =>
            typeof entry === "string" ? entry : entry.name,
        );
        const extraNames = ["section", "font", "center", "nav", "main", "u"];
        const attributePool = [
            "title",
            "lang",
            "dir",
            "class",
            "id",
            "name",
            "href",
            "src",
            "srcset",
            "cite",
            "alt",
            "width",
            "datetime",
            "colspan",
        ];
        const configArbitrary: fc.Arbitrary<SanitizerConfigType> = fc
            .record({
                kept: fc.shuffledSubarray([...keptNames, ...extraNames]),
                unwrap: fc.shuffledSubarray(extraNames, { maxLength: 3 }),
                removed: fc.shuffledSubarray(keptNames, { maxLength: 3 }),
                global: fc.shuffledSubarray(attributePool),
                perElement: fc.shuffledSubarray(attributePool, {
                    maxLength: 4,
                }),
                removedAttributes: fc.shuffledSubarray(attributePool, {
                    maxLength: 2,
                }),
                schemes: fc.shuffledSubarray(
                    ["http", "https", "mailto", "tel", "ftp", "sms", "HTTP"],
                    { maxLength: 4 },
                ),
                comments: fc.boolean(),
                dataAttributes: fc.boolean(),
            })
            .map(
                ({
                    kept,
                    unwrap,
                    removed,
                    global,
                    perElement,
                    removedAttributes,
                    schemes,
                    comments,
                    dataAttributes,
                }) => ({
                    elements: kept
                        .filter((name) => !unwrap.includes(name))
                        .map((name, index) =>
                            index % 3 === 0
                                ? { name, attributes: perElement }
                                : name,
                        ),
                    // A name cannot be both removed and unwrapped.
                    removeElements: removed.filter(
                        (name) => !unwrap.includes(name),
                    ),
                    replaceWithChildrenElements: unwrap,
                    attributes: global,
                    removeAttributes: removedAttributes,
                    allowedURLSchemes: schemes,
                    comments,
                    dataAttributes,
                }),
            );

        it("keeps only what the resolved config keeps, safely and idempotently", () => {
            fc.assert(
                fc.property(
                    configArbitrary,
                    markupArbitrary,
                    (config, html) => {
                        expectSafeAndStable(createSanitizer(config), html);
                    },
                ),
                propertyParameters,
            );
        });
    });

    describe("entity encodings", () => {
        const payloads = [
            "javascript:alert(1)",
            "vbscript:msgbox(1)",
            "data:text/html;base64,PHNjcmlwdD4=",
        ];
        const spacers = [
            "",
            "",
            "\t",
            "\n",
            "\r",
            "&Tab;",
            "&NewLine;",
            "&#9;",
            "&#x0A;",
            "&#13;",
        ];

        /** One character written one of several ways. */
        const encodedCharacter = (character: string) =>
            fc
                .tuple(
                    fc.constantFrom(
                        "raw",
                        "decimal",
                        "decimal-padded",
                        "decimal-no-semicolon",
                        "hex",
                        "hex-upper",
                        "hex-padded-no-semicolon",
                        "case",
                    ),
                    fc.constantFrom(...spacers),
                )
                .map(([style, spacer]) => {
                    const code = character.codePointAt(0) ?? 0;
                    let encoded: string;
                    switch (style) {
                        case "decimal":
                            encoded = `&#${code};`;
                            break;
                        case "decimal-padded":
                            encoded = `&#${String(code).padStart(7, "0")};`;
                            break;
                        case "decimal-no-semicolon":
                            encoded = `&#${code}`;
                            break;
                        case "hex":
                            encoded = `&#x${code.toString(16)};`;
                            break;
                        case "hex-upper":
                            encoded = `&#X${code.toString(16).toUpperCase()};`;
                            break;
                        case "hex-padded-no-semicolon":
                            encoded = `&#x${code.toString(16).padStart(6, "0")}`;
                            break;
                        case "case":
                            encoded = character.toUpperCase();
                            break;
                        default:
                            encoded = character;
                    }
                    // A no-semicolon entity runs into a digit that follows,
                    // so keep a space-free separator after it.
                    return `${encoded}${spacer}`;
                });

        const encodedPayload = fc.constantFrom(...payloads).chain((payload) =>
            fc
                .tuple(
                    ...[...payload].map((character, index) =>
                        // Only the scheme and its colon, so the rest stays readable.
                        index <= payload.indexOf(":")
                            ? encodedCharacter(character)
                            : fc.constant(character),
                    ),
                )
                .map((parts) => parts.join("")),
        );

        it("drops a dangerous URL however it is encoded, in every URL attribute", () => {
            fc.assert(
                fc.property(
                    encodedPayload,
                    fc.constantFrom("href", "src", "cite"),
                    fc.constantFrom("a", "img", "blockquote", "q"),
                    fc.constantFrom("", " ", "\u0001 ", "\u00a0"),
                    fc.constantFrom(...sanitizerList),
                    (payload, attribute, element, prefix, sanitizer) => {
                        const html = `<${element} ${attribute}="${prefix}${payload}">x</${element}>`;
                        expectSafeAndStable(sanitizer, html);
                    },
                ),
                propertyParameters,
            );
        });

        it("keeps text with entities meaning the same text", () => {
            const textPiece = fc.constantFrom(
                "a",
                " ",
                "&lt;",
                "&gt;",
                "&amp;",
                "&quot;",
                "&#39;",
                "&#x3C;script&#x3E;",
                "&#60;img&#62;",
                "&ltb&gt",
                "&notit;",
                "&copy",
                "caf\u00e9",
                "\u2603",
                "&#0;",
                "&#xD800;",
            );
            fc.assert(
                fc.property(
                    fc.array(textPiece, { maxLength: 12 }),
                    (pieces) => {
                        const html = pieces.join("");
                        const output =
                            xssVectorSanitizers.default.sanitizeHTML(html);
                        const text = (value: string) =>
                            JSON.stringify(parseHTMLFragment(value).children);
                        expect(text(output)).toBe(text(html));
                        expect(output).not.toMatch(/<(?!\/?[a-z])/u);
                    },
                ),
                propertyParameters,
            );
        });
    });

    describe("vector mutation", () => {
        const edit = fc.constantFrom(
            "delete",
            "duplicate",
            "insert-quote",
            "insert-bracket",
            "upper",
            "insert-nul",
            "insert-tab",
            "swap",
        );

        /** Applies one edit at a position. */
        function applyEdit(input: string, kind: string, at: number): string {
            const position = input.length === 0 ? 0 : at % input.length;
            switch (kind) {
                case "delete":
                    return input.slice(0, position) + input.slice(position + 1);
                case "duplicate":
                    return (
                        input.slice(0, position) +
                        input.slice(position, position + 3) +
                        input.slice(position)
                    );
                case "insert-quote":
                    return `${input.slice(0, position)}"${input.slice(position)}`;
                case "insert-bracket":
                    return `${input.slice(0, position)}<${input.slice(position)}`;
                case "upper":
                    return (
                        input.slice(0, position) +
                        input.slice(position).toUpperCase()
                    );
                case "insert-nul":
                    return `${input.slice(0, position)}\u0000${input.slice(position)}`;
                case "insert-tab":
                    return `${input.slice(0, position)}\t${input.slice(position)}`;
                default:
                    return (
                        input.slice(position, position + 4) +
                        input.slice(0, position) +
                        input.slice(position + 4)
                    );
            }
        }

        it("keeps every vector safe and idempotent after random edits", () => {
            fc.assert(
                fc.property(
                    fc.constantFrom(...xssVectors),
                    fc.array(fc.tuple(edit, fc.nat(400)), {
                        minLength: 1,
                        maxLength: 4,
                    }),
                    (vector, edits) => {
                        const mutated = edits.reduce(
                            (html, [kind, at]) => applyEdit(html, kind, at),
                            vector.input,
                        );
                        expectSafeAndStable(
                            xssVectorSanitizers[vector.config ?? "default"],
                            mutated,
                        );
                    },
                ),
                propertyParameters,
            );
        });

        it("keeps two vectors joined, in either order, safe and idempotent", () => {
            fc.assert(
                fc.property(
                    fc.constantFrom(...xssVectors),
                    fc.constantFrom(...xssVectors),
                    fc.constantFrom(...sanitizerList),
                    (first, second, sanitizer) => {
                        expectSafeAndStable(
                            sanitizer,
                            first.input + second.input,
                        );
                        expectSafeAndStable(
                            sanitizer,
                            second.input + first.input,
                        );
                    },
                ),
                propertyParameters,
            );
        });
    });
});
