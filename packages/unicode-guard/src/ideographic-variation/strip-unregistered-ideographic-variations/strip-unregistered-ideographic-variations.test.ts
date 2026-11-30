import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { guardText } from "../../index.js";
import { stripUnregisteredIdeographicVariations } from "../index.js";

describe("stripUnregisteredIdeographicVariations", () => {
    it("keeps a registered ideographic variation sequence", () => {
        const registered = "\u3402\u{E0100}";
        expect(stripUnregisteredIdeographicVariations(registered)).toBe(
            registered,
        );
        expect(stripUnregisteredIdeographicVariations(`a${registered}b`)).toBe(
            `a${registered}b`,
        );
    });

    it.each([
        {
            text: "\u4E00\u{E0120}",
            expected: "\u4E00",
            scenario: "an unregistered selector after an ideograph",
        },
        {
            text: "a\u{E0100}b",
            expected: "ab",
            scenario: "a selector after a Latin letter",
        },
        {
            text: "\u{E0100}x",
            expected: "x",
            scenario: "a selector at the start",
        },
        {
            text: "\u3402\u{E0100}\u{E0100}",
            expected: "\u3402\u{E0100}",
            scenario: "a second selector after a registered sequence",
        },
        { text: "\u3402\u{E01EF}", expected: "\u3402", scenario: "VS256" },
    ])("strips $scenario", ({ text, expected }) => {
        expect(stripUnregisteredIdeographicVariations(text)).toBe(expected);
    });

    it("leaves other text, other variation selectors, and lone surrogates alone", () => {
        expect(stripUnregisteredIdeographicVariations("")).toBe("");
        expect(
            stripUnregisteredIdeographicVariations("\u2764\uFE0F a\u200Bb"),
        ).toBe("\u2764\uFE0F a\u200Bb");
        expect(stripUnregisteredIdeographicVariations("\uD800\u{E0100}")).toBe(
            "\uD800",
        );
    });

    it("finishes what guardText leaves on the root entry", () => {
        const kept = guardText("\u4E00\u{E0120}\u3402\u{E0100}").text;
        expect(kept).toBe("\u4E00\u{E0120}\u3402\u{E0100}");
        expect(stripUnregisteredIdeographicVariations(kept)).toBe(
            "\u4E00\u3402\u{E0100}",
        );
    });

    it("is idempotent and never adds characters", () => {
        const piece = fc.constantFrom(
            "\u3402",
            "\u4E00",
            "a",
            "\u{E0100}",
            "\u{E0120}",
            "\uFE0F",
            "\uD800",
        );
        fc.assert(
            fc.property(fc.array(piece, { maxLength: 8 }), (pieces) => {
                const text = pieces.join("");
                const stripped = stripUnregisteredIdeographicVariations(text);
                return (
                    stripped.length <= text.length &&
                    stripUnregisteredIdeographicVariations(stripped) ===
                        stripped
                );
            }),
            { seed: 20261130 },
        );
    });

    it("throws TypeError when text is not a string", () => {
        expect(() =>
            stripUnregisteredIdeographicVariations(null as unknown as string),
        ).toThrow(
            new TypeError(
                'stripUnregisteredIdeographicVariations: expected "text" to be a string, but received null.',
            ),
        );
    });
});
