import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
    collapseWhitespace,
    convertCase,
    decodeBase64URL,
    drop,
    dropLast,
    encodeBase64URL,
    ensurePrefix,
    ensureSuffix,
    fromPunycode,
    fromUTF8Bytes,
    getStringLength,
    pad,
    quoteString,
    take,
    takeLast,
    toCamelCase,
    toCapitalCase,
    toConstantCase,
    toDotCase,
    toKebabCase,
    toLowerCase,
    toNoCase,
    toPascalCase,
    toPascalSnakeCase,
    toPathCase,
    toPunycode,
    toSentenceCase,
    toSnakeCase,
    toTitleCase,
    toTrainCase,
    toUpperCase,
    toUTF8Bytes,
    unquoteString,
} from "./index.js";
import type { CaseNameType } from "./index.js";

const propertyParameters = { numRuns: 20, seed: 20_261_130 };

const caseConverters = [
    ["camel", toCamelCase],
    ["pascal", toPascalCase],
    ["snake", toSnakeCase],
    ["kebab", toKebabCase],
    ["constant", toConstantCase],
    ["dot", toDotCase],
    ["path", toPathCase],
    ["train", toTrainCase],
    ["pascal-snake", toPascalSnakeCase],
    ["sentence", toSentenceCase],
    ["title", toTitleCase],
    ["capital", toCapitalCase],
    ["no-case", toNoCase],
    ["lower", toLowerCase],
    ["upper", toUpperCase],
] as const satisfies ReadonlyArray<
    readonly [CaseNameType, (value: string) => string | undefined]
>;

const safeWordAlphabet = "abc XYZ-_" as const;
const asciiLabelAlphabet = "abcdefghijklmnopqrstuvwxyz0123456789" as const;
const unicodeLabelAlphabet = "abcüé你م123" as const;
const quoteStyles = ["double", "single", "backtick"] as const;

describe("string invariants", () => {
    it("reassembles a string from take and drop of the same count", () => {
        fc.assert(
            fc.property(
                fc.string({ maxLength: 24 }),
                fc.integer({ min: 0, max: 24 }),
                (value, count) => {
                    const prefix = take({
                        value,
                        count,
                        unit: "codeUnit",
                    });
                    const rest = drop({
                        value,
                        count,
                        unit: "codeUnit",
                    });
                    expect(`${prefix ?? ""}${rest ?? ""}`).toBe(value);
                },
            ),
            propertyParameters,
        );
    });

    it("reassembles a string from dropLast and takeLast of the same count", () => {
        fc.assert(
            fc.property(
                fc.string({ maxLength: 24 }),
                fc.integer({ min: 0, max: 24 }),
                (value, count) => {
                    const rest = dropLast({
                        value,
                        count,
                        unit: "codeUnit",
                    });
                    const suffix = takeLast({
                        value,
                        count,
                        unit: "codeUnit",
                    });
                    expect(`${rest ?? ""}${suffix ?? ""}`).toBe(value);
                },
            ),
            propertyParameters,
        );
    });

    it("round-trips encodeBase64URL and decodeBase64URL", () => {
        fc.assert(
            fc.property(fc.string({ maxLength: 24 }), (value) => {
                expect(decodeBase64URL(encodeBase64URL(value))).toBe(value);
            }),
            propertyParameters,
        );
    });

    it("round-trips toUTF8Bytes and fromUTF8Bytes", () => {
        fc.assert(
            fc.property(fc.string({ maxLength: 24 }), (value) => {
                expect(fromUTF8Bytes(toUTF8Bytes(value))).toBe(value);
            }),
            propertyParameters,
        );
    });

    it("leaves an ASCII domain label unchanged in both punycode directions", () => {
        fc.assert(
            fc.property(
                fc.string({
                    unit: fc.constantFrom(...asciiLabelAlphabet),
                    minLength: 1,
                    maxLength: 20,
                }),
                (value) => {
                    expect(toPunycode(value)).toBe(value);
                    expect(fromPunycode(value)).toBe(value);
                },
            ),
            propertyParameters,
        );
    });

    it("round-trips a domain label through toPunycode and fromPunycode", () => {
        fc.assert(
            fc.property(
                fc.string({
                    unit: fc.constantFrom(...unicodeLabelAlphabet),
                    minLength: 1,
                    maxLength: 20,
                }),
                (value) => {
                    const encoded = toPunycode(value);
                    expect(encoded).toBeDefined();
                    expect(fromPunycode(encoded)).toBe(value);
                },
            ),
            propertyParameters,
        );
    });

    it("round-trips quoteString and unquoteString for each style", () => {
        fc.assert(
            fc.property(
                fc.string({ maxLength: 20 }),
                fc.constantFrom(...quoteStyles),
                (value, style) => {
                    const quoted = quoteString({ value, style });
                    expect(unquoteString({ value: quoted ?? "", style })).toBe(
                        value,
                    );
                },
            ),
            propertyParameters,
        );
    });

    it("is idempotent for ensurePrefix, ensureSuffix, and collapseWhitespace", () => {
        fc.assert(
            fc.property(fc.string({ maxLength: 20 }), (value) => {
                const withPrefix = ensurePrefix({
                    value,
                    prefix: "pre-",
                });
                expect(
                    ensurePrefix({
                        value: withPrefix ?? "",
                        prefix: "pre-",
                    }),
                ).toBe(withPrefix);

                const withSuffix = ensureSuffix({
                    value,
                    suffix: "-end",
                });
                expect(
                    ensureSuffix({
                        value: withSuffix ?? "",
                        suffix: "-end",
                    }),
                ).toBe(withSuffix);

                const collapsed = collapseWhitespace(value);
                expect(collapseWhitespace(collapsed ?? "")).toBe(collapsed);
            }),
            propertyParameters,
        );
    });

    it("pads a string out to at least the requested code-unit length", () => {
        fc.assert(
            fc.property(
                fc.string({ maxLength: 16 }),
                fc.integer({ min: 0, max: 24 }),
                (value, maximumLength) => {
                    const padded = pad({
                        value,
                        maximumLength,
                        unit: "codeUnit",
                    });
                    expect(
                        getStringLength({
                            value: padded ?? "",
                            unit: "codeUnit",
                        }),
                    ).toBe(Math.max(value.length, maximumLength));
                },
            ),
            propertyParameters,
        );
    });

    it("matches convertCase with the dedicated case function", () => {
        fc.assert(
            fc.property(
                fc.constantFrom(...caseConverters),
                fc.string({
                    unit: fc.constantFrom(...safeWordAlphabet),
                    maxLength: 16,
                }),
                ([caseName, convert], value) => {
                    expect(convertCase({ value, case: caseName })).toBe(
                        convert(value),
                    );
                },
            ),
            propertyParameters,
        );
    });
});
