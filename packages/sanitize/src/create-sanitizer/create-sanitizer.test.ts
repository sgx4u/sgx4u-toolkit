import fc from "fast-check";
import { describe, expect, it, vi } from "vitest";
import {
    alwaysRejectedSchemes,
    alwaysRemovedElements,
    defaultAllowedURLSchemes,
    defaultGlobalAttributes,
    defaultPlainElements,
    urlAttributes,
} from "../constants/sanitizer-policy.constants.js";
import {
    createSanitizer,
    defaultSanitizerConfig,
    sanitizeHTML,
} from "../index.js";
import type {
    SanitizerConfigType,
    SanitizerElementEntryType,
} from "../index.js";

const propertyParameters = { numRuns: 200, seed: 20_261_130 };

/** Looks up a kept element's resolved attribute list. */
function attributesOf(
    elements: readonly { name: string; attributes: readonly string[] }[],
    name: string,
): readonly string[] | undefined {
    return elements.find((element) => element.name === name)?.attributes;
}

describe("defaultSanitizerConfig", () => {
    it("is frozen, including its arrays and element entries", () => {
        expect(Object.isFrozen(defaultSanitizerConfig)).toBe(true);
        expect(Object.isFrozen(defaultSanitizerConfig.elements)).toBe(true);
        expect(Object.isFrozen(defaultSanitizerConfig.attributes)).toBe(true);
        expect(Object.isFrozen(defaultSanitizerConfig.allowedURLSchemes)).toBe(
            true,
        );
        const anchor = defaultSanitizerConfig.elements.find(
            (entry) => typeof entry === "object" && entry.name === "a",
        );
        expect(anchor && typeof anchor === "object").toBe(true);
        if (typeof anchor === "object") {
            expect(Object.isFrozen(anchor)).toBe(true);
            expect(Object.isFrozen(anchor.attributes)).toBe(true);
        }
    });

    it("does not list a forbidden element, scheme, or default class, id, or style", () => {
        const names = defaultSanitizerConfig.elements.map((entry) =>
            typeof entry === "string" ? entry : entry.name,
        );
        for (const name of alwaysRemovedElements) {
            expect(names).not.toContain(name);
        }
        expect(defaultSanitizerConfig.allowedURLSchemes).toEqual([
            "http",
            "https",
            "mailto",
        ]);
        expect(defaultSanitizerConfig.attributes).toEqual([
            "title",
            "lang",
            "dir",
        ]);
        expect(defaultSanitizerConfig.comments).toBe(false);
        expect(defaultSanitizerConfig.dataAttributes).toBe(false);
        expect(defaultSanitizerConfig.idPrefix).toBe("user-content-");
        expect(names).toEqual(
            expect.arrayContaining([...defaultPlainElements, "a", "img"]),
        );
    });
});

describe("createSanitizer", () => {
    it("returns the default policy when called with no config, undefined, or an empty object", () => {
        const fromOmitted = createSanitizer();
        const fromUndefined = createSanitizer(undefined);
        const fromEmpty = createSanitizer({});
        const fromDefault = createSanitizer({ ...defaultSanitizerConfig });

        expect(fromOmitted.config).toEqual(fromUndefined.config);
        expect(fromOmitted.config).toEqual(fromEmpty.config);
        expect(fromOmitted.config).toEqual(fromDefault.config);
        expect(fromOmitted.config.allowedURLSchemes).toEqual([
            ...defaultAllowedURLSchemes,
        ]);
        expect(fromOmitted.config.urlAttributes).toEqual([...urlAttributes]);
        expect(fromOmitted.config.needsDomClobberingDenylist).toBe(false);
        expect(fromOmitted.config.idPrefix).toBe("user-content-");
        expect(fromOmitted.config.comments).toBe(false);
        expect(fromOmitted.config.dataAttributes).toBe(false);
        expect(fromOmitted.config.replaceWithChildrenElements).toEqual([]);
        expect(attributesOf(fromOmitted.config.elements, "a")).toEqual(
            [...defaultGlobalAttributes, "href"].sort(),
        );
        expect(attributesOf(fromOmitted.config.elements, "img")).toEqual([
            "alt",
            "dir",
            "height",
            "lang",
            "src",
            "title",
            "width",
        ]);
        expect(attributesOf(fromOmitted.config.elements, "td")).toEqual([
            "colspan",
            "dir",
            "lang",
            "rowspan",
            "scope",
            "title",
        ]);
        expect(attributesOf(fromOmitted.config.elements, "time")).toContain(
            "datetime",
        );
        expect(
            attributesOf(fromOmitted.config.elements, "blockquote"),
        ).toContain("cite");
        expect(
            fromOmitted.config.elements.map((element) => element.name),
        ).toEqual([
            "a",
            "abbr",
            "b",
            "blockquote",
            "br",
            "caption",
            "cite",
            "code",
            "dd",
            "del",
            "dfn",
            "div",
            "dl",
            "dt",
            "em",
            "figcaption",
            "figure",
            "h1",
            "h2",
            "h3",
            "h4",
            "h5",
            "h6",
            "hr",
            "i",
            "img",
            "ins",
            "kbd",
            "li",
            "mark",
            "ol",
            "p",
            "pre",
            "q",
            "s",
            "samp",
            "small",
            "span",
            "strong",
            "sub",
            "sup",
            "table",
            "tbody",
            "td",
            "tfoot",
            "th",
            "thead",
            "time",
            "tr",
            "u",
            "ul",
        ]);
    });

    it("returns the config and a sanitizeHTML method", () => {
        expect(Object.keys(createSanitizer())).toEqual([
            "config",
            "sanitizeHTML",
        ]);
        expect(typeof createSanitizer().sanitizeHTML).toBe("function");
    });

    it("freezes the resolved config so a caller cannot widen it later", () => {
        const { config } = createSanitizer();
        expect(Object.isFrozen(config)).toBe(true);
        expect(Object.isFrozen(config.elements)).toBe(true);
        expect(Object.isFrozen(config.elements[0])).toBe(true);
        expect(Object.isFrozen(config.elements[0]?.attributes)).toBe(true);
        expect(Object.isFrozen(config.allowedURLSchemes)).toBe(true);
        expect(() => {
            (config as { comments: boolean }).comments = true;
        }).toThrow();
    });

    it("does not mutate the object or arrays the caller passed in", () => {
        const elements: SanitizerElementEntryType[] = ["p", "a"];
        const allowedURLSchemes = ["https"];
        const config: SanitizerConfigType = { elements, allowedURLSchemes };
        const { config: resolved } = createSanitizer(config);

        expect(elements).toEqual(["p", "a"]);
        expect(allowedURLSchemes).toEqual(["https"]);
        elements.push("script");
        allowedURLSchemes.push("javascript");
        expect(resolved.elements.map((element) => element.name)).toEqual([
            "a",
            "p",
        ]);
        expect(resolved.allowedURLSchemes).toEqual(["https"]);
    });

    it("treats an empty elements array as no elements, not as the default", () => {
        const { config } = createSanitizer({ elements: [] });
        expect(config.elements).toEqual([]);
    });

    it("treats an empty scheme list as relative URLs only", () => {
        expect(
            createSanitizer({ allowedURLSchemes: [] }).config.allowedURLSchemes,
        ).toEqual([]);
    });

    it("accepts a narrower element list and object attribute entries", () => {
        const { config } = createSanitizer({
            elements: [
                "p",
                { name: "A", attributes: [{ name: "Href" }, "title"] },
            ],
            attributes: [],
        });
        expect(attributesOf(config.elements, "a")).toEqual(["href", "title"]);
        expect(attributesOf(config.elements, "p")).toEqual([]);
        expect(config.elements.map((element) => element.name)).toEqual([
            "a",
            "p",
        ]);
    });

    it("subtracts removeAttributes and removeElements from the resolved policy", () => {
        const { config } = createSanitizer({
            removeElements: ["img", { name: "TABLE" }],
            removeAttributes: ["title", { name: "Dir" }],
        });
        expect(attributesOf(config.elements, "img")).toBeUndefined();
        expect(attributesOf(config.elements, "table")).toBeUndefined();
        expect(attributesOf(config.elements, "p")).toEqual(["lang"]);
        expect(attributesOf(config.elements, "a")).not.toContain("title");
    });

    it("lets a per-element removeAttributes drop a global attribute on that element only", () => {
        const { config } = createSanitizer({
            elements: ["p", { name: "span", removeAttributes: ["title"] }],
        });
        expect(attributesOf(config.elements, "p")).toContain("title");
        expect(attributesOf(config.elements, "span")).toEqual(["dir", "lang"]);
    });

    it("records that a DOM-clobbering denylist is needed when id or name is allowed", () => {
        expect(createSanitizer().config.needsDomClobberingDenylist).toBe(false);
        expect(
            createSanitizer({ attributes: ["id"] }).config
                .needsDomClobberingDenylist,
        ).toBe(true);
        expect(
            createSanitizer({
                elements: [{ name: "a", attributes: ["name"] }],
                attributes: [],
            }).config.needsDomClobberingDenylist,
        ).toBe(true);
        expect(
            createSanitizer({
                attributes: ["id", "lang"],
                removeAttributes: ["id"],
            }).config.needsDomClobberingDenylist,
        ).toBe(false);
    });

    it("defaults idPrefix to user-content- and accepts false or a custom string", () => {
        expect(createSanitizer().config.idPrefix).toBe("user-content-");
        expect(createSanitizer({ idPrefix: false }).config.idPrefix).toBe(
            false,
        );
        expect(createSanitizer({ idPrefix: "note-" }).config.idPrefix).toBe(
            "note-",
        );
    });

    it.each([
        { scenario: "an empty string", value: "" },
        {
            scenario: "a short prefix with no hyphen or underscore",
            value: "on",
        },
        { scenario: "a prefix of an identifier", value: "co" },
        { scenario: "a built-in name", value: "cookie" },
        {
            scenario: "a prefix that does not end in a hyphen or underscore",
            value: "user-content",
        },
        { scenario: "a prefix that starts with a hyphen", value: "-note" },
        { scenario: "a prefix that starts with a digit", value: "1-" },
        { scenario: "a prefix with a space", value: "a b-" },
        { scenario: "a prefix with a NUL", value: "a\u0000-" },
        { scenario: "a prefix with a DEL character", value: "a\u007F-" },
        { scenario: "a prefix that is only a hyphen", value: "-" },
        { scenario: "a lone surrogate", value: "\uD800-" },
    ])("throws a RangeError when idPrefix is $scenario", ({ value }) => {
        expect(() => createSanitizer({ idPrefix: value })).toThrow(RangeError);
        expect(() => createSanitizer({ idPrefix: value })).toThrow(
            /config\.idPrefix.*ends with a hyphen or underscore, or false/s,
        );
    });

    it("accepts a custom prefix that ends with a hyphen or underscore", () => {
        expect(createSanitizer({ idPrefix: "note-" }).config.idPrefix).toBe(
            "note-",
        );
        expect(createSanitizer({ idPrefix: "x_" }).config.idPrefix).toBe("x_");
    });

    it("ignores config fields inherited from Object.prototype", () => {
        const prototype = Object.prototype as Record<string, unknown>;
        const keys = [
            "allowedURLSchemes",
            "comments",
            "dataAttributes",
            "attributes",
            "idPrefix",
        ] as const;
        const previous = new Map<
            string,
            { present: boolean; value: unknown }
        >();
        for (const key of keys) {
            previous.set(key, {
                present: Object.hasOwn(prototype, key),
                value: prototype[key],
            });
        }
        try {
            prototype.allowedURLSchemes = ["blob"];
            prototype.comments = true;
            prototype.dataAttributes = true;
            prototype.attributes = ["id", "target"];
            prototype.idPrefix = false;

            const { config } = createSanitizer();
            expect(config.allowedURLSchemes).toEqual([
                "http",
                "https",
                "mailto",
            ]);
            expect(config.comments).toBe(false);
            expect(config.dataAttributes).toBe(false);
            expect(config.idPrefix).toBe("user-content-");
            expect(config.needsDomClobberingDenylist).toBe(false);
            expect(sanitizeHTML('<a href="blob:x">y</a>')).toBe("<a>y</a>");
            expect(sanitizeHTML("<!-- a -->b")).toBe("b");
            expect(
                attributesOf(
                    createSanitizer({ elements: [{ name: "p" }] }).config
                        .elements,
                    "p",
                ),
            ).toEqual(["dir", "lang", "title"]);
        } finally {
            for (const key of keys) {
                const saved = previous.get(key);
                if (saved === undefined) continue;
                if (saved.present) {
                    prototype[key] = saved.value;
                } else {
                    delete prototype[key];
                }
            }
        }
    });

    it("keeps comments and dataAttributes when the caller opts in", () => {
        const { config } = createSanitizer({
            comments: true,
            dataAttributes: true,
        });
        expect(config.comments).toBe(true);
        expect(config.dataAttributes).toBe(true);
    });

    it("accepts extra safe schemes and lowercases and sorts them", () => {
        const { config } = createSanitizer({
            allowedURLSchemes: ["HTTPS", "ftp", "http", "tel"],
        });
        expect(config.allowedURLSchemes).toEqual([
            "ftp",
            "http",
            "https",
            "tel",
        ]);
    });

    it("accepts xlink:href and xml:lang as attribute names", () => {
        const { config } = createSanitizer({
            elements: [{ name: "a", attributes: ["xlink:href", "xml:lang"] }],
        });
        expect(attributesOf(config.elements, "a")).toEqual(
            expect.arrayContaining(["xlink:href", "xml:lang"]),
        );
    });

    it("accepts an unwrap list for elements that are not always removed", () => {
        const { config } = createSanitizer({
            replaceWithChildrenElements: ["span", { name: "FONT" }],
            elements: ["p"],
        });
        expect(config.replaceWithChildrenElements).toEqual(["font", "span"]);
        expect(attributesOf(config.elements, "span")).toBeUndefined();
    });

    it.each([
        { value: null, scenario: "null" },
        { value: [], scenario: "an array" },
        { value: "p", scenario: "a string" },
        { value: 1, scenario: "a number" },
        { value: () => ({}), scenario: "a function" },
        { value: new Map([["elements", []]]), scenario: "a Map" },
        { value: new Date(0), scenario: "a Date" },
        {
            value: new (class {
                elements = ["p"];
            })(),
            scenario: "a class instance",
        },
    ])("throws a TypeError for $scenario", ({ value }) => {
        expect(() => createSanitizer(value as never)).toThrow(TypeError);
        expect(() => createSanitizer(value as never)).toThrow(
            /createSanitizer.*config.*a plain object/s,
        );
    });

    it("accepts a plain object without a prototype or from another realm", () => {
        const bare = Object.assign(Object.create(null) as object, {
            elements: ["p"],
        });
        // Another realm has its own Object.prototype, which also ends
        // the chain. A null-prototype object stands in for it here.
        const foreign = Object.assign(
            Object.create(Object.create(null) as object) as object,
            { elements: ["p"] },
        );
        for (const config of [bare, foreign]) {
            expect(
                createSanitizer(config).config.elements.map(
                    (element) => element.name,
                ),
            ).toEqual(["p"]);
        }
    });

    it("throws a TypeError for an unknown config key", () => {
        expect(() => createSanitizer({ allowScripts: true } as never)).toThrow(
            TypeError,
        );
        expect(() => createSanitizer({ allowScripts: true } as never)).toThrow(
            /config\.allowScripts.*a known option/s,
        );
    });

    it.each([
        { field: "comments", value: "true", expected: "a boolean" },
        { field: "dataAttributes", value: 1, expected: "a boolean" },
        { field: "elements", value: "p", expected: "an array" },
        { field: "attributes", value: "href", expected: "an array" },
        { field: "allowedURLSchemes", value: "http", expected: "an array" },
        {
            field: "idPrefix",
            value: 1,
            expected: "a string, or false",
        },
        {
            field: "removeElements",
            value: { name: "img" },
            expected: "an array",
        },
    ])(
        "throws a TypeError when $field is $expected, not $value",
        ({ field, value, expected }) => {
            expect(() => createSanitizer({ [field]: value } as never)).toThrow(
                TypeError,
            );
            expect(() => createSanitizer({ [field]: value } as never)).toThrow(
                new RegExp(`config\\.${field}.*${expected}`, "s"),
            );
        },
    );

    it("throws a TypeError when an element entry is neither a string nor a named object", () => {
        expect(() => createSanitizer({ elements: [1] as never })).toThrow(
            TypeError,
        );
        expect(() =>
            createSanitizer({ elements: [{ attributes: ["href"] }] as never }),
        ).toThrow(/config\.elements\[0\]\.name.*a string/s);
        expect(() =>
            createSanitizer({
                elements: [{ name: "a", href: true }] as never,
            }),
        ).toThrow(/config\.elements\[0\]\.href.*a known option/s);
        expect(() =>
            createSanitizer({ elements: [new Map([["name", "p"]])] as never }),
        ).toThrow(/config\.elements\[0\].*a string or an object with a name/s);
    });

    it.each([
        { field: "elements" },
        { field: "removeElements" },
        { field: "replaceWithChildrenElements" },
        { field: "attributes" },
        { field: "allowedURLSchemes" },
    ])("throws a TypeError for a hole in $field", ({ field }) => {
        // eslint-disable-next-line no-sparse-arrays -- the hole is the input under test
        const config = { [field]: [, "p"] } as never;
        expect(() => createSanitizer(config)).toThrow(TypeError);
        expect(() => createSanitizer(config)).toThrow(
            new RegExp(`createSanitizer.*config\\.${field}\\[0\\]`, "s"),
        );
    });

    it("throws a TypeError when a remove or unwrap entry carries attribute lists", () => {
        expect(() =>
            createSanitizer({
                removeElements: [{ name: "img", attributes: ["src"] }],
            }),
        ).toThrow(TypeError);
        expect(() =>
            createSanitizer({
                replaceWithChildrenElements: [
                    { name: "span", removeAttributes: ["title"] },
                ],
            }),
        ).toThrow(TypeError);
    });

    it.each(alwaysRemovedElements.map((name) => ({ name })))(
        "throws a RangeError when allowing the always-removed element $name",
        ({ name }) => {
            expect(() => createSanitizer({ elements: [name] })).toThrow(
                RangeError,
            );
            expect(() =>
                createSanitizer({ elements: [{ name: name.toUpperCase() }] }),
            ).toThrow(/config\.elements.*an allowed element name/s);
        },
    );

    it.each(alwaysRemovedElements.map((name) => ({ name })))(
        "throws a RangeError when unwrapping the always-removed element $name",
        ({ name }) => {
            expect(() =>
                createSanitizer({
                    elements: ["p"],
                    replaceWithChildrenElements: [name],
                }),
            ).toThrow(RangeError);
            expect(() =>
                createSanitizer({
                    elements: ["p"],
                    replaceWithChildrenElements: [name],
                }),
            ).toThrow(
                /config\.replaceWithChildrenElements.*an element that can be unwrapped/s,
            );
        },
    );

    it("throws a RangeError when an element is both kept and unwrapped", () => {
        expect(() =>
            createSanitizer({
                elements: ["span"],
                replaceWithChildrenElements: ["span"],
            }),
        ).toThrow(/not also in config\.elements/s);
    });

    it("throws a RangeError when an element is both removed and unwrapped", () => {
        // The HTML Sanitizer API treats this config as invalid, and
        // honouring either list would silently ignore the other.
        const config = {
            removeElements: ["span"],
            replaceWithChildrenElements: ["SPAN"],
        };
        expect(() => createSanitizer(config)).toThrow(RangeError);
        expect(() => createSanitizer(config)).toThrow(
            /config\.replaceWithChildrenElements.*not also in config\.removeElements.*span/s,
        );
    });

    it("sorts kept elements by code unit, whatever the default locale", () => {
        // In Danish, "aa" sorts after "z", so a locale-aware sort would
        // make the resolved order depend on the machine.
        const localeCompare = vi
            .spyOn(String.prototype, "localeCompare")
            .mockImplementation(function (this: string, other: string) {
                return new Intl.Collator("da").compare(this, other);
            });
        try {
            const { config } = createSanitizer({
                elements: ["ab", "aa-x", "a1", "a-b", "z"],
            });
            expect(config.elements.map((element) => element.name)).toEqual([
                "a-b",
                "a1",
                "aa-x",
                "ab",
                "z",
            ]);
        } finally {
            localeCompare.mockRestore();
        }
    });

    it.each([
        { name: "onclick", scenario: "an event-handler attribute" },
        { name: "ONERROR", scenario: "an uppercase event-handler attribute" },
        { name: "style", scenario: "style" },
        { name: "STYLE", scenario: "uppercase style" },
        { name: "srcdoc", scenario: "srcdoc" },
        { name: "one", scenario: "a name that starts with on" },
    ])("throws a RangeError when allowing $scenario", ({ name }) => {
        expect(() => createSanitizer({ attributes: [name] })).toThrow(
            RangeError,
        );
        expect(() =>
            createSanitizer({
                elements: [{ name: "p", attributes: [name] }],
            }),
        ).toThrow(/an allowed attribute name/s);
    });

    it("allows style and event-handler names only on a remove list", () => {
        const { config } = createSanitizer({
            removeAttributes: ["style", "onclick", "srcdoc"],
        });
        expect(attributesOf(config.elements, "p")).toEqual([
            "dir",
            "lang",
            "title",
        ]);
    });

    it.each(alwaysRejectedSchemes.map((scheme) => ({ scheme })))(
        "throws a RangeError when allowing the $scheme scheme",
        ({ scheme }) => {
            expect(() =>
                createSanitizer({ allowedURLSchemes: [scheme] }),
            ).toThrow(RangeError);
            expect(() =>
                createSanitizer({
                    allowedURLSchemes: [scheme.toUpperCase()],
                }),
            ).toThrow(/an allowed scheme name/s);
        },
    );

    it.each([
        { value: "", scenario: "an empty string" },
        { value: "http:", scenario: "a trailing colon" },
        { value: "http://", scenario: "a scheme with slashes" },
        { value: "1http", scenario: "a leading digit" },
        { value: "+http", scenario: "a leading plus" },
        { value: "ht tp", scenario: "a space" },
        { value: "ht_tp", scenario: "an underscore" },
        {
            value: "\u212Ahttp",
            scenario: "a Kelvin sign that would lowercase to k",
        },
    ])("throws a RangeError for $scenario as a scheme", ({ value }) => {
        expect(() => createSanitizer({ allowedURLSchemes: [value] })).toThrow(
            RangeError,
        );
        expect(() => createSanitizer({ allowedURLSchemes: [value] })).toThrow(
            /a valid scheme name without a colon/s,
        );
    });

    it.each([
        { value: "", scenario: "an empty string" },
        { value: "1div", scenario: "a leading digit" },
        { value: "p p", scenario: "a space" },
        { value: "div.p", scenario: "a dot" },
        { value: "<script", scenario: "a delimiter" },
        { value: "p:a", scenario: "a colon" },
    ])("throws a RangeError for $scenario as an element name", ({ value }) => {
        expect(() => createSanitizer({ elements: [value] })).toThrow(
            RangeError,
        );
    });

    it("throws a RangeError for a malformed attribute name", () => {
        expect(() => createSanitizer({ attributes: [""] })).toThrow(RangeError);
        expect(() => createSanitizer({ attributes: ["1href"] })).toThrow(
            RangeError,
        );
        expect(() => createSanitizer({ attributes: [":href"] })).toThrow(
            RangeError,
        );
        expect(() => createSanitizer({ attributes: ["\u212Aml"] })).toThrow(
            RangeError,
        );
    });

    it("merges duplicate element entries and drops duplicate attribute names", () => {
        const { config } = createSanitizer({
            elements: [
                { name: "a", attributes: ["href"] },
                {
                    name: "a",
                    attributes: ["hreflang"],
                    removeAttributes: ["title"],
                },
            ],
            attributes: ["title", "TITLE", "lang"],
        });
        expect(attributesOf(config.elements, "a")).toEqual([
            "href",
            "hreflang",
            "lang",
        ]);
    });

    it("throws a TypeError when a scheme or attribute entry is not a string or named object", () => {
        expect(() =>
            createSanitizer({ allowedURLSchemes: [1] as never }),
        ).toThrow(/config\.allowedURLSchemes\[0\].*a string/s);
        expect(() => createSanitizer({ attributes: [1] as never })).toThrow(
            /config\.attributes\[0\].*a string or an object with a name/s,
        );
        expect(() =>
            createSanitizer({ attributes: [{ name: 1 }] as never }),
        ).toThrow(/config\.attributes\[0\]\.name.*a string/s);
    });

    describe("properties", () => {
        const defaultElementNames = defaultSanitizerConfig.elements.map(
            (entry) => (typeof entry === "string" ? entry : entry.name),
        );

        it("accepts any subset of the default element names and agrees with a second call", () => {
            fc.assert(
                fc.property(
                    fc.shuffledSubarray(defaultElementNames, {
                        minLength: 0,
                    }),
                    (names) => {
                        const first = createSanitizer({ elements: names });
                        const second = createSanitizer({
                            elements: [...names],
                        });
                        expect(first.config).toEqual(second.config);
                        expect(
                            first.config.elements.map(
                                (element) => element.name,
                            ),
                        ).toEqual([...new Set(names)].sort());
                    },
                ),
                propertyParameters,
            );
        });

        it("rejects every always-removed element and every always-rejected scheme", () => {
            fc.assert(
                fc.property(
                    fc.constantFrom(...alwaysRemovedElements),
                    fc.constantFrom(...alwaysRejectedSchemes),
                    fc.boolean(),
                    (element, scheme, uppercase) => {
                        const elementName = uppercase
                            ? element.toUpperCase()
                            : element;
                        const schemeName = uppercase
                            ? scheme.toUpperCase()
                            : scheme;
                        expect(() =>
                            createSanitizer({ elements: [elementName] }),
                        ).toThrow(RangeError);
                        expect(() =>
                            createSanitizer({
                                allowedURLSchemes: [schemeName],
                            }),
                        ).toThrow(RangeError);
                    },
                ),
                propertyParameters,
            );
        });

        it("rejects unknown keys and leaves the input object unchanged", () => {
            fc.assert(
                fc.property(
                    fc
                        .string({ minLength: 1, maxLength: 12 })
                        .filter(
                            (key) =>
                                !/^(elements|removeElements|replaceWithChildrenElements|attributes|removeAttributes|comments|dataAttributes|allowedURLSchemes|idPrefix)$/.test(
                                    key,
                                ),
                        ),
                    (key) => {
                        const config = { [key]: true };
                        const before = { ...config };
                        expect(() => createSanitizer(config as never)).toThrow(
                            TypeError,
                        );
                        expect(config).toEqual(before);
                    },
                ),
                propertyParameters,
            );
        });

        it("accepts any list of well-formed extra schemes that are not rejected", () => {
            const extraScheme = fc
                .tuple(
                    fc.constantFrom(..."abcdefghijklmNOPQRSTUVWXYZ"),
                    fc.string({
                        unit: fc.constantFrom(..."abcxyzABCXYZ019+.-"),
                        maxLength: 8,
                    }),
                )
                .map(([first, rest]) => first + rest)
                .filter(
                    (scheme) =>
                        !alwaysRejectedSchemes.includes(scheme.toLowerCase()),
                );

            fc.assert(
                fc.property(
                    fc.array(extraScheme, { maxLength: 6 }),
                    (schemes) => {
                        const { config } = createSanitizer({
                            allowedURLSchemes: schemes,
                        });
                        expect(config.allowedURLSchemes).toEqual(
                            [
                                ...new Set(
                                    schemes.map((scheme) =>
                                        scheme.toLowerCase(),
                                    ),
                                ),
                            ].sort(),
                        );
                    },
                ),
                propertyParameters,
            );
        });
    });
});
