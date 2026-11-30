import { describe, expect, it } from "vitest";
import { isRegisteredIdeographicVariation } from "../index.js";

describe("isRegisteredIdeographicVariation", () => {
    it.each([
        { sequence: "\u3402\u{E0100}", scenario: "U+3402 with VS17" },
        {
            sequence: "\u{20000}\u{E0100}",
            scenario: "a supplementary-plane base",
        },
    ])("accepts the registered sequence $scenario", ({ sequence }) => {
        expect(isRegisteredIdeographicVariation(sequence)).toBe(true);
    });

    it.each([
        {
            sequence: "\u4E00\u{E0120}",
            scenario: "an ideograph with an unregistered VS49",
        },
        { sequence: "\u4E00\u{E01EF}", scenario: "an ideograph with VS256" },
        { sequence: "a\u{E0100}", scenario: "a Latin letter with VS17" },
        { sequence: "\u3402\uFE00", scenario: "an ideograph with VS1" },
        {
            sequence: "\u3402\u{E00FF}",
            scenario: "the code point just below VS17",
        },
        {
            sequence: "\u3402\u{E01F0}",
            scenario: "the code point just above VS256",
        },
        { sequence: "\u3402", scenario: "a base without a selector" },
        { sequence: "\u{E0100}", scenario: "a selector without a base" },
        {
            sequence: "\u3402\u{E0100}x",
            scenario: "a registered sequence with trailing text",
        },
        { sequence: "\u3402\u{E0100}\u{E0100}", scenario: "two selectors" },
        { sequence: "", scenario: "an empty string" },
        { sequence: "\uD800\u{E0100}", scenario: "a lone surrogate base" },
    ])("rejects $scenario", ({ sequence }) => {
        expect(isRegisteredIdeographicVariation(sequence)).toBe(false);
    });

    it("throws TypeError when sequence is not a string", () => {
        expect(() =>
            isRegisteredIdeographicVariation(1 as unknown as string),
        ).toThrow(
            new TypeError(
                'isRegisteredIdeographicVariation: expected "sequence" to be a string, but received 1.',
            ),
        );
    });
});
