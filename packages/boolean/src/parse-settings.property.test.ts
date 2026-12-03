import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
    createBoolean,
    formatBoolean,
    isParseableBoolean,
    listBooleanLocales,
    parseBoolean,
} from "./index.js";
import type {
    BooleanCapitalizationType,
    BooleanFormatStyleType,
} from "./index.js";

const propertyParameters = { numRuns: 200, seed: 20_261_203 };

const localeArbitrary = fc.constantFrom(
    "en",
    "fr",
    "tr",
    "de-AT",
    "el",
    "es",
    "zh-Hans",
    "no",
    "xx",
    "",
);

const optionsArbitrary = fc.record(
    {
        locale: localeArbitrary,
        truthyWords: fc.subarray(["oui", "ja", "jep", "SÍ", "aye"]),
        falsyWords: fc.subarray(["nein", "nope", "NAY", "non", "niet"]),
        wordListMode: fc.constantFrom("extend", "replace"),
        caseSensitive: fc.boolean(),
        trim: fc.boolean(),
        lenient: fc.boolean(),
        fallback: fc.boolean(),
    },
    { requiredKeys: [] },
);

const valueArbitrary = fc.oneof(
    fc.constantFrom(
        "yes",
        " NO ",
        "Oui",
        "ja",
        "nein",
        "SÍ",
        "si\u0301",
        "DİSABLED",
        "yss",
        "mo",
        "",
        "  ",
        "maybe",
        "1",
        "0",
    ),
    fc.string({ maxLength: 6 }),
    fc.boolean(),
    fc.constantFrom(0, 1, -0, 2, Number.NaN),
    fc.constantFrom(null, undefined),
);

/** Runs `run` and returns its result, or the error name when it throws. */
function outcomeOf(run: () => unknown): unknown {
    try {
        return run();
    } catch (error) {
        return error instanceof Error ? error.name : "thrown";
    }
}

describe("parse settings are resolved per call", () => {
    it("matches parseBoolean with the same options for every createBoolean call", () => {
        fc.assert(
            fc.property(
                valueArbitrary,
                optionsArbitrary,
                optionsArbitrary,
                (value, config, override) => {
                    let instance: ReturnType<typeof createBoolean>;
                    try {
                        instance = createBoolean(config);
                    } catch (error) {
                        expect(error).toBeInstanceOf(RangeError);
                        expect(
                            outcomeOf(() => parseBoolean({ value, ...config })),
                        ).toBe("RangeError");
                        return;
                    }

                    expect(
                        outcomeOf(() => instance.parseBoolean(value)),
                    ).toStrictEqual(
                        outcomeOf(() => parseBoolean({ value, ...config })),
                    );
                    expect(
                        outcomeOf(() =>
                            instance.parseBoolean({ value, ...override }),
                        ),
                    ).toStrictEqual(
                        outcomeOf(() =>
                            parseBoolean({ value, ...config, ...override }),
                        ),
                    );
                    expect(
                        outcomeOf(() => instance.isParseableBoolean(value)),
                    ).toStrictEqual(
                        outcomeOf(() =>
                            isParseableBoolean({
                                value,
                                ...config,
                                fallback: undefined,
                            }),
                        ),
                    );
                },
            ),
            propertyParameters,
        );
    });

    it("keeps a call without options on the defaults after calls that set options", () => {
        fc.assert(
            fc.property(valueArbitrary, optionsArbitrary, (value, options) => {
                outcomeOf(() => parseBoolean({ value, ...options }));
                outcomeOf(() => isParseableBoolean({ value, ...options }));

                const defaults = {
                    value,
                    trim: true,
                    caseSensitive: false,
                    lenient: false,
                    wordListMode: "extend",
                } as const;
                expect(parseBoolean(value)).toBe(parseBoolean(defaults));
                expect(isParseableBoolean(value)).toBe(
                    isParseableBoolean(defaults),
                );
            }),
            propertyParameters,
        );
    });

    it("keeps an instance on its stored options after a call that overrides them", () => {
        fc.assert(
            fc.property(
                valueArbitrary,
                optionsArbitrary,
                optionsArbitrary,
                (value, config, override) => {
                    let instance: ReturnType<typeof createBoolean>;
                    try {
                        instance = createBoolean(config);
                    } catch {
                        return;
                    }

                    const before = outcomeOf(() =>
                        instance.parseBoolean(value),
                    );
                    outcomeOf(() =>
                        instance.parseBoolean({ value, ...override }),
                    );
                    expect(outcomeOf(() => instance.parseBoolean(value))).toBe(
                        before,
                    );
                },
            ),
            propertyParameters,
        );
    });
});

describe("formatBoolean and parseBoolean agree", () => {
    it("parses what formatBoolean writes in the same locale", () => {
        fc.assert(
            fc.property(
                fc.boolean(),
                fc.constantFrom(
                    ...listBooleanLocales(),
                    "tr-TR",
                    "no",
                    "pt-BR",
                ),
                fc.constantFrom<BooleanFormatStyleType>(
                    "true-false",
                    "yes-no",
                    "on-off",
                    "enabled-disabled",
                    "y-n",
                    "t-f",
                    "1-0",
                ),
                fc.constantFrom<BooleanCapitalizationType>(
                    "lower",
                    "sentence",
                    "upper",
                ),
                (value, locale, style, capitalization) => {
                    const text = formatBoolean({
                        value,
                        style,
                        locale,
                        capitalization,
                    });

                    expect(parseBoolean({ value: text, locale })).toBe(value);
                },
            ),
            propertyParameters,
        );
    });
});
