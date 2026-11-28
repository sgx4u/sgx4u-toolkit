import { describe, expect, it } from "vitest";
import { transliterate } from "./transliterate.js";

describe("transliterate", () => {
    it("maps Latin, Greek, Cyrillic, Arabic, Hebrew, and Devanagari", () => {
        expect(transliterate("Äpfel")).toBe("Apfel");
        expect(transliterate({ value: "Äpfel", locale: "de" })).toBe("Aepfel");
        expect(transliterate({ value: "Größe", locale: "de-DE" })).toBe(
            "Groesse",
        );
        expect(transliterate("β")).toBe("v");
        expect(transliterate("Привет")).toBe("Privet");
        expect(transliterate("ب")).toBe("b");
        expect(transliterate("ש")).toBe("sh");
        expect(transliterate("क")).toBe("k");
        expect(transliterate("")).toBe("");
        expect(transliterate(null as never)).toBeUndefined();
    });

    it("rejects an empty locale", () => {
        expect(() => transliterate({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
    });
});

describe("transliterate locale and decomposition", () => {
    it.each([
        {
            locale: "de-",
            expected: "Aepfel",
            scenario: "a malformed German tag the runtime rejects",
        },
        {
            locale: ["en", "de"],
            expected: "Aepfel",
            scenario: "a list holding German",
        },
        {
            locale: "!!",
            expected: "Apfel",
            scenario: "a malformed tag that is not German",
        },
        { locale: "en", expected: "Apfel", scenario: "English" },
    ])("maps with $scenario", ({ locale, expected }) => {
        expect(transliterate({ value: "\u00c4pfel", locale })).toBe(expected);
    });

    it.each([
        {
            value: "\u1e69",
            expected: "s",
            scenario: "a letter with two marks that has no direct entry",
        },
        {
            value: "\u01ff",
            expected: "o",
            scenario: "a letter whose base letter has a direct entry",
        },
    ])("removes marks from $scenario", ({ value, expected }) => {
        expect(transliterate(value)).toBe(expected);
    });
});
