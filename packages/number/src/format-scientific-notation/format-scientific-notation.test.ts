import { describe, expect, it } from "vitest";
import { formatScientificNotation } from "../index.js";

describe("formatScientificNotation", () => {
    it("covers the documented behavior", () => {
        expect(
            formatScientificNotation({
                value: 12345,
                locale: "en-US",
                maximumSignificantDigits: 3,
            }),
        ).toBe(
            new Intl.NumberFormat("en-US", {
                notation: "scientific",
                maximumSignificantDigits: 3,
            }).format(12345),
        );
    });
});

describe("formatScientificNotation options", () => {
    it("formats with a locale and a significant digit limit", () => {
        expect(
            formatScientificNotation({
                value: 12345.678,
                locale: "en-US",
                maximumSignificantDigits: 3,
            }),
        ).toBe("1.23E4");
    });

    it("formats with only a locale", () => {
        expect(formatScientificNotation({ value: 1500, locale: "en-US" })).toBe(
            "1.5E3",
        );
    });

    it("formats with only a significant digit limit", () => {
        expect(
            formatScientificNotation({
                value: 12345,
                maximumSignificantDigits: 2,
            }),
        ).toBe("1.2E4");
    });
});
