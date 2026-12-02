import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
    getHTMLAttributeURLScheme,
    parseHTMLFragment,
} from "../html-parser.js";

/** Milliseconds for a million-character value. A quadratic scan would take minutes. */
const longValueTimeLimit = 30_000;

const propertyParameters = { numRuns: 500, seed: 20_261_130 };

/** Characters a URL parser drops from the start of a value. */
const strippedLeadingCharacters = "\u0000\u0001\u0008\u000B\u001F\t\n\r ";

/** Characters a URL parser drops anywhere in a value. */
const removedEverywhereCharacters = "\t\n\r";

/** The parts a hostile URL is made of, so random values reach every branch. */
const urlFragments = [
    ...strippedLeadingCharacters,
    ..."aAjJsS09+-.:/?#\\%&;=@ \u00A0\u212A\uFF1A\uD83D",
    "javascript",
];

describe("getHTMLAttributeURLScheme", () => {
    it.each([
        {
            value: "http://example.com/a",
            expected: "http",
            scenario: "an http URL",
        },
        {
            value: "https://example.com",
            expected: "https",
            scenario: "an https URL",
        },
        {
            value: "mailto:a@b.co",
            expected: "mailto",
            scenario: "a scheme without slashes",
        },
        {
            value: "javascript:alert(1)",
            expected: "javascript",
            scenario: "a script URL",
        },
        {
            value: "data:text/html,<b>",
            expected: "data",
            scenario: "a data URL",
        },
        {
            value: "tel:+15550100",
            expected: "tel",
            scenario: "a scheme followed by a plus sign",
        },
        {
            value: "a:",
            expected: "a",
            scenario: "a one-letter scheme with nothing after it",
        },
        {
            value: "web+app-x.y1:z",
            expected: "web+app-x.y1",
            scenario: "every allowed scheme punctuation mark and a digit",
        },
        {
            value: "http:a:b",
            expected: "http",
            scenario: "a second colon after the scheme",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(getHTMLAttributeURLScheme(value)).toBe(expected);
    });

    it.each([
        {
            value: "JAVASCRIPT:alert(1)",
            expected: "javascript",
            scenario: "uppercase",
        },
        {
            value: "JavaScript:alert(1)",
            expected: "javascript",
            scenario: "mixed case",
        },
        {
            value: "HTTPS://example.com",
            expected: "https",
            scenario: "an uppercase https scheme",
        },
    ])("lowercases the scheme for $scenario", ({ value, expected }) => {
        expect(getHTMLAttributeURLScheme(value)).toBe(expected);
    });

    it.each([
        { value: "java\tscript:alert(1)", scenario: "a tab inside the scheme" },
        {
            value: "java\nscript:alert(1)",
            scenario: "a line feed inside the scheme",
        },
        {
            value: "java\rscript:alert(1)",
            scenario: "a carriage return inside the scheme",
        },
        { value: "javascript\t:alert(1)", scenario: "a tab before the colon" },
        { value: "\tjavascript:alert(1)", scenario: "a leading tab" },
        {
            value: "\u0000javascript:alert(1)",
            scenario: "a leading null character",
        },
        {
            value: "\u0001\u001F javascript:alert(1)",
            scenario: "leading control characters and a space",
        },
        {
            value: " JAVASCRIPT:alert(1)",
            scenario: "a leading space and uppercase",
        },
        {
            value: "\n\r\t java\t\nscr\ript:alert(1)",
            scenario: "leading and embedded line breaks and tabs together",
        },
        { value: "javascript:alert(1)  \n", scenario: "trailing whitespace" },
    ])("reads a script URL as a browser does for $scenario", ({ value }) => {
        expect(getHTMLAttributeURLScheme(value)).toBe("javascript");
    });

    it("does not decode character references, because the parser already did", () => {
        expect(
            getHTMLAttributeURLScheme("jav&#x09;ascript:alert(1)"),
        ).toBeUndefined();
        expect(
            getHTMLAttributeURLScheme("java&Tab;script:alert(1)"),
        ).toBeUndefined();
        expect(
            getHTMLAttributeURLScheme("&#106;avascript:alert(1)"),
        ).toBeUndefined();
    });

    it("sees the scheme in an attribute value the parser has decoded", () => {
        const fragment = parseHTMLFragment(
            '<a href="jav&#x09;ascript:alert(1)">x</a>',
        );
        const anchor = fragment.children[0];
        if (anchor?.type !== "element") throw new Error("expected an element");

        expect(anchor.attributes[0]?.value).toBe("jav\tascript:alert(1)");
        expect(
            getHTMLAttributeURLScheme(anchor.attributes[0]?.value ?? ""),
        ).toBe("javascript");
    });

    it.each([
        { value: "//host/path", scenario: "a protocol-relative URL" },
        {
            value: "//host:8080/path",
            scenario: "a protocol-relative URL with a port",
        },
        {
            value: "/path:with-colon",
            scenario: "a colon after a leading slash",
        },
        { value: "?q=a:b", scenario: "a query only" },
        { value: "#x:y", scenario: "a fragment only" },
        { value: "./a:b", scenario: "a dot segment before a colon" },
        { value: "../a:b", scenario: "a parent segment before a colon" },
        { value: "a/b:c", scenario: "a slash before the colon" },
        { value: "a?b:c", scenario: "a question mark before the colon" },
        { value: "a#b:c", scenario: "a hash before the colon" },
        { value: "page.html", scenario: "a relative file name" },
        { value: "javascript", scenario: "scheme letters without a colon" },
        { value: "", scenario: "an empty string" },
        { value: " \t\n", scenario: "only whitespace" },
        { value: "\u0000", scenario: "only a null character" },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(getHTMLAttributeURLScheme(value)).toBeUndefined();
    });

    it.each([
        { value: ":foo", scenario: "a colon first" },
        { value: " \t:foo", scenario: "a colon first after stripping" },
        { value: "1http://a", scenario: "a digit first" },
        { value: "+x:y", scenario: "a plus sign first" },
        { value: "-x:y", scenario: "a hyphen first" },
        { value: ".x:y", scenario: "a dot first" },
        { value: "ht tp://a", scenario: "a space inside the scheme" },
        { value: "ht_tp://a", scenario: "an underscore in the scheme" },
        {
            value: "java\u0000script:alert(1)",
            scenario: "a null character inside the scheme",
        },
        {
            value: "java\u000Bscript:alert(1)",
            scenario: "a control character inside the scheme",
        },
        {
            value: "java\\script:alert(1)",
            scenario: "a backslash inside the scheme",
        },
        {
            value: "\u00A0javascript:alert(1)",
            scenario: "a leading no-break space, which is not stripped",
        },
        {
            value: "\u2028javascript:alert(1)",
            scenario: "a leading line separator, which is not stripped",
        },
        {
            value: "\uFEFFjavascript:alert(1)",
            scenario: "a leading byte order mark, which is not stripped",
        },
        { value: "javascript\uFF1Aalert(1)", scenario: "a full-width colon" },
        { value: "ｊavascript:alert(1)", scenario: "a full-width letter" },
        {
            value: "\u212Aml:x",
            scenario: "a Kelvin sign that would lowercase to k",
        },
        { value: "é:x", scenario: "a non-ASCII letter" },
        { value: "\uD83D:x", scenario: "a lone surrogate" },
    ])(
        "returns undefined for $scenario, which is not a scheme",
        ({ value }) => {
            expect(getHTMLAttributeURLScheme(value)).toBeUndefined();
        },
    );

    it("stops at the first colon and ignores the rest of the URL", () => {
        expect(getHTMLAttributeURLScheme("http:\u0000//[bad")).toBe("http");
        expect(getHTMLAttributeURLScheme("x:" + "a:".repeat(10_000))).toBe("x");
    });

    it(
        "scans a long value without a colon in one pass",
        { timeout: longValueTimeLimit },
        () => {
            expect(
                getHTMLAttributeURLScheme("a".repeat(1_000_000)),
            ).toBeUndefined();
            expect(
                getHTMLAttributeURLScheme(" ".repeat(1_000_000) + "b:"),
            ).toBe("b");
            expect(getHTMLAttributeURLScheme("a\t".repeat(500_000) + ":")).toBe(
                "a".repeat(500_000),
            );
        },
    );

    it("throws a TypeError that names the argument for a non-string", () => {
        for (const value of [undefined, null, 1, {}, ["http:"], Symbol("s")]) {
            expect(() => getHTMLAttributeURLScheme(value as never)).toThrow(
                TypeError,
            );
        }
        expect(() => getHTMLAttributeURLScheme(undefined as never)).toThrow(
            /getHTMLAttributeURLScheme.*value.*a string/s,
        );
    });

    it("returns the same result when called again with the same value", () => {
        const value = " Java\tScript:alert(1)";

        expect(getHTMLAttributeURLScheme(value)).toBe(
            getHTMLAttributeURLScheme(value),
        );
        expect(value).toBe(" Java\tScript:alert(1)");
    });

    describe("properties", () => {
        const schemeArbitrary = fc
            .tuple(
                fc.constantFrom(..."abcxyzABCXYZ"),
                fc.string({
                    unit: fc.constantFrom(..."abcxyzABCXYZ019+-."),
                    maxLength: 12,
                }),
            )
            .map(([first, rest]) => first + rest);
        const restArbitrary = fc.string({
            unit: fc.constantFrom(...urlFragments),
            maxLength: 20,
        });

        it("returns the lowercase scheme of any valid scheme followed by a colon", () => {
            fc.assert(
                fc.property(schemeArbitrary, restArbitrary, (scheme, rest) => {
                    expect(getHTMLAttributeURLScheme(`${scheme}:${rest}`)).toBe(
                        scheme.toLowerCase(),
                    );
                }),
                propertyParameters,
            );
        });

        it("is unchanged by leading strippable characters and embedded tabs and line breaks", () => {
            const strippedArbitrary = fc.string({
                unit: fc.constantFrom(...strippedLeadingCharacters),
                maxLength: 8,
            });
            const insertionArbitrary = fc.array(
                fc.record({
                    position: fc.nat(40),
                    character: fc.constantFrom(...removedEverywhereCharacters),
                }),
                { maxLength: 6 },
            );

            fc.assert(
                fc.property(
                    restArbitrary,
                    strippedArbitrary,
                    insertionArbitrary,
                    (value, leading, insertions) => {
                        let disturbed = value;
                        for (const { position, character } of insertions) {
                            const index = position % (disturbed.length + 1);
                            disturbed =
                                disturbed.slice(0, index) +
                                character +
                                disturbed.slice(index);
                        }

                        expect(
                            getHTMLAttributeURLScheme(leading + disturbed),
                        ).toBe(getHTMLAttributeURLScheme(value));
                    },
                ),
                propertyParameters,
            );
        });

        it("returns undefined or a lowercase scheme for any string, and never throws", () => {
            fc.assert(
                fc.property(
                    fc.string({ unit: "grapheme-ascii", maxLength: 40 }),
                    fc.string({ maxLength: 40 }),
                    (ascii, anything) => {
                        for (const value of [ascii, anything]) {
                            const scheme = getHTMLAttributeURLScheme(value);
                            if (scheme !== undefined)
                                expect(scheme).toMatch(/^[a-z][a-z\d+.-]*$/);
                        }
                    },
                ),
                propertyParameters,
            );
        });

        it("agrees with the platform URL parser about whether a scheme is present", () => {
            const baseScheme = "base-scheme";
            fc.assert(
                fc.property(restArbitrary, (value) => {
                    let protocol: string;
                    try {
                        protocol = new URL(value, `${baseScheme}://host/`)
                            .protocol;
                    } catch {
                        return; // The platform rejects it, so there is nothing to compare.
                    }

                    expect(protocol).toBe(
                        `${getHTMLAttributeURLScheme(value) ?? baseScheme}:`,
                    );
                }),
                propertyParameters,
            );
        });
    });
});
