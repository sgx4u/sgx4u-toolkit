import { describe, expect, it } from "vitest";
import { creditCardDetector, redact } from "../index.js";

function findValues(text: string): string[] {
    return [...creditCardDetector.find(text)].map(({ start, end }) =>
        text.slice(start, end),
    );
}

describe("creditCardDetector", () => {
    it.each([
        {
            text: "Card 4111 1111 1111 1111.",
            expected: "4111 1111 1111 1111",
            scenario: "a Visa test card with spaces",
        },
        {
            text: "5555-5555-5555-4444",
            expected: "5555-5555-5555-4444",
            scenario: "a Mastercard test card with hyphens",
        },
        {
            text: "378282246310005",
            expected: "378282246310005",
            scenario: "an American Express test card without separators",
        },
    ])("finds $scenario", ({ text, expected }) => {
        expect(findValues(text)).toEqual([expected]);
    });

    it.each([
        {
            text: "4111 1111 1111 1112",
            scenario: "a number that fails the Luhn check",
        },
        {
            text: "41111111111111110",
            scenario: "a Visa number with a wrong length",
        },
        {
            text: "94111111111111111",
            scenario: "digits that continue a longer number",
        },
        { text: "4111  1111 1111 1111", scenario: "two separators in a row" },
    ])("ignores $scenario", ({ text }) => {
        expect(findValues(text)).toEqual([]);
    });

    it("masks with maskCreditCard and keeps the separators", () => {
        expect(
            redact({
                text: "4111-1111-1111-1111",
                detectors: [creditCardDetector],
                style: "mask",
            }).text,
        ).toBe("****-****-****-1111");
    });
});
