import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { toConfusableSkeleton } from "../index.js";

describe("toConfusableSkeleton", () => {
    it("maps a cyrillic look-alike onto the latin prototype", () => {
        expect(toConfusableSkeleton("\u0430")).toBe(toConfusableSkeleton("a"));
        expect(toConfusableSkeleton("p\u0430yp\u0430l")).toBe(
            toConfusableSkeleton("paypal"),
        );
    });

    it("removes default-ignorable characters before it maps", () => {
        expect(toConfusableSkeleton("pay\u200Bpal")).toBe("paypal");
        expect(toConfusableSkeleton("pa\u00ADypal")).toBe("paypal");
        expect(toConfusableSkeleton("a\u034Fb\uFE0F\uFEFF")).toBe("ab");
        expect(toConfusableSkeleton("a\u{E0061}b")).toBe("ab");
        expect(toConfusableSkeleton("a\u202Eb")).toBe("ab");
        expect(toConfusableSkeleton("\u3164")).toBe("");
        expect(toConfusableSkeleton("\u200B")).toBe("");
        expect(toConfusableSkeleton("p\u200B\u0430yp\u0430l")).toBe("paypal");
    });

    it("ignores every default-ignorable code point between two letters", () => {
        const defaultIgnorable = /\p{Default_Ignorable_Code_Point}/u;
        let checked = 0;
        for (let codePoint = 0; codePoint <= 0x10ffff; codePoint += 1) {
            const character = String.fromCodePoint(
                codePoint >= 0xd800 && codePoint <= 0xdfff ? 0x20 : codePoint,
            );
            if (!defaultIgnorable.test(character)) continue;
            checked += 1;
            expect(toConfusableSkeleton(`a${character}b`)).toBe("ab");
        }
        expect(checked).toBeGreaterThan(4000);
    });

    it("gives the same skeleton with hidden characters inserted anywhere", () => {
        fc.assert(
            fc.property(
                fc.string({ maxLength: 12 }),
                fc.array(
                    fc.tuple(
                        fc.nat(12),
                        fc.constantFrom(
                            "\u200B",
                            "\u200D",
                            "\u00AD",
                            "\u034F",
                            "\uFE0F",
                            "\u2060",
                            "\u{E0041}",
                            "\u202E",
                        ),
                    ),
                    { maxLength: 4 },
                ),
                (text, insertions) => {
                    const characters = [...text];
                    for (const [position, hidden] of insertions) {
                        characters.splice(
                            Math.min(position, characters.length),
                            0,
                            hidden,
                        );
                    }
                    const withHidden = characters.join("");
                    expect(toConfusableSkeleton(withHidden)).toBe(
                        toConfusableSkeleton(text),
                    );
                },
            ),
            { seed: 20261203 },
        );
    });

    it("is idempotent for typical text and not for a character whose prototype has a prototype", () => {
        const samples = ["paypal", "p\u0430yp\u0430l", "Café", ""];
        for (const sample of samples) {
            const skeleton = toConfusableSkeleton(sample);
            expect(toConfusableSkeleton(skeleton)).toBe(skeleton);
        }

        const once = toConfusableSkeleton("\u01C4");
        expect(toConfusableSkeleton(once)).not.toBe(once);
    });

    it("returns an empty string for an empty string and leaves an unmapped character", () => {
        expect(toConfusableSkeleton("")).toBe("");
        expect(toConfusableSkeleton(" ")).toBe(" ");
    });

    it("does not throw for a lone surrogate", () => {
        expect(toConfusableSkeleton("\uD800")).toBe("\uD800");
    });

    it("throws TypeError when text is not a string", () => {
        expect(() => toConfusableSkeleton(1 as unknown as string)).toThrow(
            TypeError,
        );
    });

    it("is idempotent for any string and does not throw", () => {
        fc.assert(
            fc.property(fc.string({ maxLength: 24 }), (text) => {
                expect(() =>
                    toConfusableSkeleton(`${text}\uD800`),
                ).not.toThrow();
                const skeleton = toConfusableSkeleton(text);
                expect(toConfusableSkeleton(skeleton)).toBe(skeleton);
            }),
            { seed: 20261130 },
        );
    });
});
