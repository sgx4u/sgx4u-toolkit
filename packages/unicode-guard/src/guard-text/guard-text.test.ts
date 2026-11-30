import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
    guardText,
    hasHiddenCharacters,
    stripHiddenCharacters,
    type HiddenCharacterReason,
} from "../index.js";

const englandFlag =
    "\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}";
const scotlandFlag =
    "\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}";
const walesFlag =
    "\u{1F3F4}\u{E0067}\u{E0062}\u{E0077}\u{E006C}\u{E0073}\u{E007F}";
const family = "👨‍👩‍👧‍👦";
const heart = "❤️";
const keycap = "2️⃣";
const persian = "\u0646\u0627\u0645\u0647\u200C\u0627";
const devanagari = "\u0915\u094D\u200C\u0937";
const bengali = "\u0995\u09CD\u200C\u09AF";
const sinhala = "\u0DC1\u0DCA\u200D\u0DBB";

function reasons(text: string): HiddenCharacterReason[] {
    return guardText(text, { mode: "detect" }).removed.map(
        (entry) => entry.reason,
    );
}

describe("guardText", () => {
    it("strips a zero-width space and reports its input index", () => {
        const result = guardText("a\u200Bb");
        expect(result.text).toBe("ab");
        expect(result.removed).toEqual([
            { codePoint: 0x200b, index: 1, reason: "zero-width" },
        ]);
    });

    it("returns the same string when nothing is hidden", () => {
        const text = "plain text";
        expect(guardText(text).text).toBe(text);
        expect(guardText(text).removed).toEqual([]);
    });

    it("leaves the text unchanged in detect mode and lists what strip would remove", () => {
        const text = "a\u200Bb";
        const detected = guardText(text, { mode: "detect", normalize: "NFC" });
        const stripped = guardText(text, { mode: "strip" });
        expect(detected.text).toBe(text);
        expect(detected.removed).toEqual(stripped.removed);
    });

    it("escapes a hidden character as a visible marker", () => {
        expect(guardText("a\u200Bb", { mode: "escape" }).text).toBe(
            "a<U+200B>b",
        );
        expect(guardText("\u{E0021}", { mode: "escape" }).text).toBe(
            "<U+E0021>",
        );
    });

    it("normalizes after stripping and not during detect", () => {
        expect(guardText("e\u0301\u200B", { normalize: "NFC" }).text).toBe("é");
        expect(
            guardText("e\u0301\u200B", { mode: "detect", normalize: "NFKC" })
                .text,
        ).toBe("e\u0301\u200B");
    });

    it("is idempotent for the default strip", () => {
        const once = guardText("a\u200B\u0000b").text;
        expect(guardText(once).text).toBe(once);
        expect(guardText(once).removed).toEqual([]);
    });

    it("keeps tab, line feed, and carriage return and strips other controls", () => {
        expect(guardText("a\tb\nc\rd").text).toBe("a\tb\nc\rd");
        expect(guardText("a\u0000b\u007Fc\u0085d").text).toBe("abcd");
        expect(reasons("\u0000\u007F\u0085")).toEqual([
            "control",
            "control",
            "control",
        ]);
    });

    it("keeps a leading byte order mark and strips a later one", () => {
        expect(guardText("\uFEFFhello").text).toBe("\uFEFFhello");
        expect(guardText("hel\uFEFFlo").text).toBe("hello");
        expect(reasons("hel\uFEFFlo")).toEqual(["default-ignorable"]);
    });

    it("strips tag characters, bidi controls, private use, and noncharacters", () => {
        expect(guardText("a\u{E0068}b").text).toBe("ab");
        expect(reasons("\u{E0068}")).toEqual(["tag"]);
        expect(guardText("a\u202Eb").text).toBe("ab");
        expect(reasons("\u202E\u2066")).toEqual([
            "bidi-control",
            "bidi-control",
        ]);
        expect(guardText("a\uE000b").text).toBe("ab");
        expect(reasons("\uE000")).toEqual(["private-use"]);
        expect(guardText("a\uFFFFb\uFDD0c").text).toBe("abc");
        expect(reasons("\uFFFF\uFDD0")).toEqual([
            "noncharacter",
            "noncharacter",
        ]);
    });

    it("strips word joiner and the invisible operators", () => {
        expect(guardText("a\u2060\u2061\u2064b").text).toBe("ab");
        expect(reasons("\u2060")).toEqual(["default-ignorable"]);
    });

    it.each([
        { character: "\u00AD", scenario: "U+00AD SOFT HYPHEN" },
        { character: "\u034F", scenario: "U+034F COMBINING GRAPHEME JOINER" },
        { character: "\u115F", scenario: "U+115F HANGUL CHOSEONG FILLER" },
        { character: "\u17B4", scenario: "U+17B4 KHMER VOWEL INHERENT AQ" },
        {
            character: "\u180B",
            scenario: "U+180B MONGOLIAN FREE VARIATION SELECTOR ONE",
        },
        { character: "\u2065", scenario: "unassigned U+2065" },
        { character: "\u206A", scenario: "U+206A INHIBIT SYMMETRIC SWAPPING" },
        { character: "\u3164", scenario: "U+3164 HANGUL FILLER" },
        { character: "\uFFA0", scenario: "U+FFA0 HALFWIDTH HANGUL FILLER" },
        { character: "\uFFF0", scenario: "unassigned U+FFF0" },
        {
            character: "\u{1BCA0}",
            scenario: "U+1BCA0 SHORTHAND FORMAT LETTER OVERLAP",
        },
        {
            character: "\u{1D173}",
            scenario: "U+1D173 MUSICAL SYMBOL BEGIN BEAM",
        },
        {
            character: "\u{E0080}",
            scenario: "unassigned U+E0080 after the Tags block",
        },
        {
            character: "\u{E01F0}",
            scenario: "unassigned U+E01F0 after the variation selectors",
        },
    ])("strips $scenario as default-ignorable", ({ character }) => {
        expect(guardText(`a${character}b`).text).toBe("ab");
        expect(reasons(character)).toEqual(["default-ignorable"]);
    });

    it("keeps the specific reason for default-ignorables that have one", () => {
        expect(reasons("\u200B\u202E\u200E\uFE0E\u{E0041}")).toEqual([
            "zero-width",
            "bidi-control",
            "directional-mark",
            "variation-selector",
            "tag",
        ]);
    });

    it("keeps visible Latin-1 characters next to the soft hyphen", () => {
        expect(guardText("\u00AC\u00AE\u00A0").text).toBe("\u00AC\u00AE\u00A0");
    });

    it("keeps bidi controls only when asked", () => {
        expect(
            guardText("a\u202Eb", { keep: { bidiControls: true } }).text,
        ).toBe("a\u202Eb");
    });

    it("keeps directional marks in right-to-left text and strips them from Latin", () => {
        expect(guardText("ab\u200Ec").text).toBe("abc");
        expect(reasons("\u200E")).toEqual(["directional-mark"]);
        expect(guardText("\u0645\u200E\u0631").text).toBe("\u0645\u200E\u0631");
        expect(guardText("\u05D0\u200F\u05D1").text).toBe("\u05D0\u200F\u05D1");
        expect(guardText("\u0645\u061C\u0631").text).toBe("\u0645\u061C\u0631");
        expect(
            guardText("\u0645\u200E\u0631", {
                keep: { directionalMarksInRightToLeftText: false },
            }).text,
        ).toBe("\u0645\u0631");
    });

    it.each([
        {
            text: "a\u061Cb",
            expected: "ab",
            scenario: "Latin text with ALM",
        },
        {
            text: "a\u061C\u200Eb",
            expected: "ab",
            scenario: "Latin text with ALM and LRM",
        },
        {
            text: "a\u0600\u200Eb",
            expected: "a\u0600b",
            scenario: "Latin text with an Arabic number sign",
        },
        {
            text: "a\u070F\u200Fb",
            expected: "a\u070Fb",
            scenario: "Latin text with the Syriac abbreviation mark",
        },
    ])(
        "strips directional marks from $scenario, which has no right-to-left letter",
        ({ text, expected }) => {
            expect(guardText(text).text).toBe(expected);
        },
    );

    it("keeps ALM and LRM next to Arabic and Hebrew letters", () => {
        expect(guardText("\u0627\u061C\u200E\u0628").text).toBe(
            "\u0627\u061C\u200E\u0628",
        );
        expect(guardText("x \u05E9\u05DC\u05D5\u05DD\u200E").text).toBe(
            "x \u05E9\u05DC\u05D5\u05DD\u200E",
        );
    });

    it("keeps ZWNJ and ZWJ that scripts need and strips them elsewhere", () => {
        expect(guardText(persian).text).toBe(persian);
        expect(guardText(devanagari).text).toBe(devanagari);
        expect(guardText(bengali).text).toBe(bengali);
        expect(guardText(sinhala).text).toBe(sinhala);
        expect(guardText("a\u200Cb\u200Dc").text).toBe("abc");
        expect(
            guardText(persian, { keep: { joinersInScripts: false } }).text,
        ).toBe(persian.replace("\u200C", ""));
    });

    it("strips a joiner that is followed by a dependent vowel", () => {
        const withVowel = "\u0915\u094D\u200D\u093E";
        expect(guardText(withVowel).text).toBe("\u0915\u094D\u093E");
    });

    it("keeps skin-tone ZWJ sequences, flags, and an incomplete keycap selector", () => {
        const couple =
            "\u{1F468}\u{1F3FB}\u200D\u2764\uFE0F\u200D\u{1F468}\u{1F3FB}";
        expect(guardText(couple).text).toBe(couple);
        const flagJoiner = "\u{1F1FA}\u{1F1F8}\u200D\u{1F468}";
        expect(guardText(flagJoiner).text).toBe(flagJoiner);
        expect(guardText("\u{1F1FA}a").text).toBe("\u{1F1FA}a");
        expect(guardText("2\uFE0Fx").text).toBe("2\uFE0Fx");
        expect(guardText("#\uFE0F\u20E3").text).toBe("#\uFE0F\u20E3");
        expect(guardText("*\uFE0F\u20E3").text).toBe("*\uFE0F\u20E3");
    });

    it("strips a non-joiner that is not between joining letters", () => {
        expect(guardText("\u0647\u200Ca").text).toBe("\u0647a");
        expect(guardText("\u200C").text).toBe("");
    });

    it("reads a supplementary character before a joiner", () => {
        expect(guardText("\u{1F600}\u200Ca").text).toBe("\u{1F600}a");
    });

    it("keeps RGI emoji sequences and strips a bare tag smuggling payload", () => {
        expect(guardText(englandFlag).text).toBe(englandFlag);
        expect(guardText(scotlandFlag).text).toBe(scotlandFlag);
        expect(guardText(walesFlag).text).toBe(walesFlag);
        expect(guardText(family).text).toBe(family);
        expect(guardText(heart).text).toBe(heart);
        expect(guardText(keycap).text).toBe(keycap);
        expect(guardText(`hello ${family} ${englandFlag}`).text).toBe(
            `hello ${family} ${englandFlag}`,
        );
        const smuggled = "ignore\u{E0020}previous";
        expect(guardText(smuggled).text).toBe("ignoreprevious");
        expect(
            guardText(englandFlag, { keep: { emojiSequences: false } }).text,
        ).not.toBe(englandFlag);
    });

    it("strips a text presentation selector", () => {
        expect(guardText("\u2764\uFE0E").text).toBe("\u2764");
    });

    it.each([
        { text: "\u3402\u{E0100}", scenario: "a registered sequence" },
        { text: "\u4E00\u{E0120}", scenario: "an unregistered selector" },
        { text: "\u4E00\u{E01EF}", scenario: "VS256" },
        {
            text: "\u{20000}\u{E0100}",
            scenario: "a supplementary-plane ideograph",
        },
        { text: "\u3007\u{E0100}", scenario: "U+3007 IDEOGRAPHIC NUMBER ZERO" },
    ])("keeps VS17..VS256 after an ideograph: $scenario", ({ text }) => {
        expect(guardText(text).text).toBe(text);
    });

    it.each([
        { text: "a\u{E0100}b", expected: "ab", scenario: "a Latin letter" },
        { text: "\u{E0100}", expected: "", scenario: "nothing" },
        {
            text: "\u3042\u{E0100}",
            expected: "\u3042",
            scenario: "a Hiragana letter",
        },
        {
            text: "\u3402\u{E0100}\u{E0101}",
            expected: "\u3402\u{E0100}",
            scenario: "another selector",
        },
    ])("strips VS17..VS256 after $scenario", ({ text, expected }) => {
        expect(guardText(text).text).toBe(expected);
        expect(reasons(text)).toEqual(["variation-selector"]);
    });

    it("does not throw for an empty string or a lone surrogate", () => {
        expect(guardText("").text).toBe("");
        expect(guardText("\uD800").text).toBe("\uD800");
        expect(guardText("a\uD800b\u200Bc").text).toBe("a\uD800bc");
    });

    it("throws TypeError when the text or an option has the wrong type", () => {
        expect(() => guardText(1 as unknown as string)).toThrow(TypeError);
        expect(() => guardText("a", { mode: "drop" as "strip" })).toThrow(
            /expected "options.mode" to be/,
        );
        expect(() => guardText("a", { normalize: "NFD" as "NFC" })).toThrow(
            /expected "options.normalize" to be/,
        );
        expect(() => guardText("a", { keep: [] as unknown as object })).toThrow(
            /expected "options.keep" to be an object/,
        );
        expect(() =>
            guardText("a", {
                keep: { emojiSequences: "yes" as unknown as boolean },
            }),
        ).toThrow(/expected "options.keep.emojiSequences" to be a boolean/);
        expect(() => guardText("a", null as unknown as object)).toThrow(
            /guardText: expected "options" to be an object/,
        );
        expect(() => guardText(1n as unknown as string)).toThrow(/1n/);
        expect(() => guardText(Symbol("mark") as unknown as string)).toThrow(
            /Symbol\(mark\)/,
        );
    });

    it("keeps every RGI emoji sequence in the fixture list", () => {
        const sequences = [
            "👨‍👩‍👧‍👦",
            "👨‍❤️‍👨",
            "\u{1F468}\u{1F3FB}\u200D\u2764\uFE0F\u200D\u{1F468}\u{1F3FB}",
            "\u{1F3F4}\u200D\u2620\uFE0F",
            "❤️",
            "2️⃣",
            englandFlag,
            scotlandFlag,
            walesFlag,
        ];
        for (const sequence of sequences) {
            expect(stripHiddenCharacters(sequence)).toBe(sequence);
        }
    });

    it("holds the strip, detect, and no-throw invariants for any string", () => {
        fc.assert(
            fc.property(fc.string({ maxLength: 24 }), (text) => {
                expect(() => guardText(text)).not.toThrow();
                expect(() => guardText(`${text}\uD800\uDFFF`)).not.toThrow();

                const stripped = stripHiddenCharacters(text);
                expect(stripHiddenCharacters(stripped)).toBe(stripped);
                expect(guardText(stripped).removed).toEqual([]);

                if (!hasHiddenCharacters(text)) {
                    expect(stripped).toBe(text);
                }

                const detected = guardText(text, { mode: "detect" });
                expect(detected.text).toBe(text);
                expect(detected.removed).toEqual(guardText(text).removed);
            }),
            { seed: 20261130 },
        );
    });
});
