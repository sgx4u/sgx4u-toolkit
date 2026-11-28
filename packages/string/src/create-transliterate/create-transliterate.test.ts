import { describe, expect, it } from "vitest";
import { createTransliterate } from "./create-transliterate.js";

describe("createTransliterate", () => {
    it("binds locale and slug settings", () => {
        const german = createTransliterate({ locale: "de" });
        expect(german.transliterate("Äpfel")).toBe("Aepfel");
        expect(german.slugifyTransliterated("Größe")).toBe("groesse");
        expect(german.transliterate({ value: "Äpfel", locale: "en" })).toBe(
            "Apfel",
        );
        const underscored = createTransliterate({
            slugifySeparator: "_",
            slugifyLowerCase: false,
        });
        expect(underscored.slugifyTransliterated("Hello World")).toBe(
            "Hello_World",
        );
        expect(
            createTransliterate({ unit: "grapheme" }).transliterate("a"),
        ).toBe("a");
    });

    it("rejects an unknown config key", () => {
        expect(() =>
            createTransliterate({ nope: true } as { locale?: string }),
        ).toThrow(RangeError);
        expect(() => createTransliterate(null as unknown as object)).toThrow(
            TypeError,
        );
    });
});

describe("createTransliterate call forms", () => {
    const german = createTransliterate({ locale: "de" });

    it("uses the bound locale when an options object leaves it out", () => {
        expect(german.transliterate({ value: "Äpfel" })).toBe("Aepfel");
        expect(german.slugifyTransliterated({ value: "Größe" })).toBe(
            "groesse",
        );
    });

    it("lets an options object override locale, separator, and lowercase", () => {
        expect(
            german.slugifyTransliterated({
                value: "Größe Test",
                locale: "en",
                separator: "_",
                lowerCase: false,
            }),
        ).toBe("Grosse_Test");
    });

    it("treats an undefined separator in an options object as empty", () => {
        expect(
            german.slugifyTransliterated({
                value: "Hello World",
                separator: undefined as never,
            }),
        ).toBe("helloworld");
    });

    it.each([
        { call: "transliterate", scenario: "transliterate" },
        { call: "slugifyTransliterated", scenario: "slugifyTransliterated" },
    ] as const)(
        "returns undefined when $scenario gets a non-string value",
        ({ call }) => {
            expect(german[call]({ value: 5 } as never)).toBeUndefined();
        },
    );

    it.each([
        { call: "transliterate", scenario: "transliterate" },
        { call: "slugifyTransliterated", scenario: "slugifyTransliterated" },
    ] as const)(
        "returns undefined when $scenario gets a number or null",
        ({ call }) => {
            expect(german[call](5 as never)).toBeUndefined();
            expect(german[call](null as never)).toBeUndefined();
        },
    );
});

describe("createTransliterate configured defaults", () => {
    const text = createTransliterate({ locale: "de", slugifySeparator: "_" });

    it("uses the configured locale by default", () => {
        expect(text.transliterate("Ü")).toBe("Ue");
    });

    it("lets a call override the configured locale", () => {
        expect(text.transliterate({ value: "Ü", locale: "en" })).toBe("U");
    });

    it("returns undefined for a non-string value", () => {
        expect(text.transliterate(1 as never)).toBeUndefined();
    });

    it("uses the configured separator when slugifying", () => {
        expect(text.slugifyTransliterated("Über uns")).toBe("ueber_uns");
    });

    it("throws a RangeError for an unknown option", () => {
        expect(() => createTransliterate({ nope: true } as never)).toThrow(
            RangeError,
        );
    });
});
