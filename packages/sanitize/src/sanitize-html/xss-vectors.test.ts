import { describe, expect, it } from "vitest";
import { sanitizeHTML } from "../index.js";
import {
    findUnsafeOutput,
    xssVectorSanitizers,
} from "./xss-safety.test-data.js";
import { xssVectors } from "./xss-vectors.test-data.js";

/*
 * Scenarios:
 * - each vector: the exact expected output, the oracle finds nothing
 *   unsafe in it, and sanitizing the output again returns it unchanged
 * - the table: at least 150 vectors, every source has some, no vector is
 *   listed twice, and the default config is not the only one used
 * - the oracle: it flags what it should, so a pass means something
 */

describe("XSS vectors", () => {
    it.each(xssVectors)(
        "$source: $scenario",
        ({ input, expected, config = "default" }) => {
            const { sanitizeHTML: sanitize, config: resolved } =
                xssVectorSanitizers[config];
            const output = sanitize(input);

            expect(output).toBe(expected);
            expect(
                findUnsafeOutput(output, resolved.allowedURLSchemes, resolved),
            ).toBeUndefined();
            expect(sanitize(output)).toBe(output);
        },
    );

    it("runs the root function the same as the default sanitizer", () => {
        for (const { input, config = "default" } of xssVectors) {
            if (config === "default") {
                expect(sanitizeHTML(input)).toBe(
                    xssVectorSanitizers.default.sanitizeHTML(input),
                );
            }
        }
    });

    describe("the table", () => {
        it("has at least 150 vectors", () => {
            expect(xssVectors.length).toBeGreaterThanOrEqual(150);
        });

        it("has vectors from every source and from more than the default config", () => {
            const sources = new Set(xssVectors.map(({ source }) => source));
            const configs = new Set(
                xssVectors.map(({ config = "default" }) => config),
            );
            expect([...sources].sort()).toEqual([
                "dompurify",
                "mxss",
                "owasp",
                "portswigger",
            ]);
            expect([...configs].sort()).toEqual([
                "comments",
                "data",
                "default",
                "https",
                "idName",
                "idNameUnprefixed",
                "srcset",
                "target",
                "targetNoRel",
                "tel",
                "unwrap",
                "urlAttrs",
            ]);
        });

        it("lists no scenario or input twice for the same config", () => {
            const scenarios = xssVectors.map(({ scenario }) => scenario);
            const inputs = xssVectors.map(
                ({ input, config = "default" }) => `${config}\u0000${input}`,
            );
            expect(new Set(scenarios).size).toBe(scenarios.length);
            expect(new Set(inputs).size).toBe(inputs.length);
        });
    });

    describe("the oracle", () => {
        it.each([
            { scenario: "a script element", output: "<script>x</script>" },
            { scenario: "a stray angle bracket", output: "a < b" },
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
                scenario: "a data URL after a comma and a vertical tab",
                output: '<img srcset="a.png 1x,\u000Bdata:x 2x">',
            },
            {
                scenario: "a javascript URL later in ping",
                output: '<a ping="https://ok.example/ javascript:x">x</a>',
            },
            {
                scenario: "a javascript background",
                output: '<td background="javascript:x">x</td>',
            },
            {
                scenario: "a target without noopener",
                output: '<a href="https://example.com/" target="w">x</a>',
            },
            { scenario: "an svg element", output: "<svg></svg>" },
            { scenario: "a comment that is never closed", output: "<!-- x" },
            { scenario: "a comment that opens with >", output: "<!--> x -->" },
            { scenario: "a comment that nests", output: "<!-- a <!-- b -->" },
            {
                scenario: "a stray bracket after a comment",
                output: "<!--a-->b<",
            },
        ])("flags $scenario", ({ output }) => {
            expect(findUnsafeOutput(output)).toBeDefined();
        });

        it("flags an element or attribute outside the config", () => {
            const { config } = xssVectorSanitizers.default;
            expect(
                findUnsafeOutput("<marquee>x</marquee>", ["http"], config),
            ).toBe("element marquee is not in the config");
            expect(
                findUnsafeOutput('<p class="x">y</p>', ["http"], config),
            ).toBe("attribute class is not in the config");
            expect(
                findUnsafeOutput('<a href="tel:1">y</a>', ["http"], config),
            ).toBe("href scheme tel");
        });

        it("accepts a forced rel when target is kept", () => {
            expect(
                findUnsafeOutput(
                    '<a href="https://example.com/" target="w" rel="noopener noreferrer">x</a>',
                    ["http", "https", "mailto"],
                    xssVectorSanitizers.targetNoRel.config,
                ),
            ).toBeUndefined();
        });

        it("accepts markup inside a comment", () => {
            expect(
                findUnsafeOutput("<!-- <script>x</script> --><p>y</p>"),
            ).toBeUndefined();
        });

        it("accepts safe output", () => {
            expect(
                findUnsafeOutput(
                    '<p title="a &lt; b">x</p><a href="https://example.com/">y</a><img src="/a.png">',
                ),
            ).toBeUndefined();
        });
    });
});
