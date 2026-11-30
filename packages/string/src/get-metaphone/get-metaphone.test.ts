import { describe, expect, it } from "vitest";
import { getMetaphone } from "./get-metaphone.js";
describe("getMetaphone", () => {
    it("encodes Smith, Robert, and Rupert", () => {
        expect(getMetaphone("Smith")).toBe("SM0");
        expect(getMetaphone("Robert")).toBe("RBRT");
        expect(getMetaphone("Rupert")).toBe("RPRT");
        expect(getMetaphone("")).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getMetaphone(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: undefined,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: undefined,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "E",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: undefined,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: undefined,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getMetaphone(input)).toEqual(expected);
    });
});

describe("getMetaphone letter rules", () => {
    it.each([
        { value: "Gem", expected: "JM", scenario: "G before E" },
        {
            value: "Ah",
            expected: "A",
            scenario: "H after a vowel and before nothing",
        },
        { value: "Asia", expected: "AX", scenario: "S before IA" },
        { value: "Cia", expected: "X", scenario: "C before IA" },
        { value: "Wa", expected: "W", scenario: "W before a vowel" },
        {
            value: "Awe",
            expected: "AW",
            scenario: "W after a vowel and before a vowel",
        },
    ])("encodes $scenario", ({ value, expected }) => {
        expect(getMetaphone(value)).toBe(expected);
    });

    it("returns undefined when every letter is dropped", () => {
        expect(getMetaphone("y")).toBeUndefined();
    });
});

describe("getMetaphone words", () => {
    it.each([
        { value: "Robert", expected: "RBRT", scenario: "a plain name" },
        { value: "Rupert", expected: "RPRT", scenario: "a plain name with P" },
        { value: "Smith", expected: "SM0", scenario: "TH as the theta symbol" },
        {
            value: "Thumb",
            expected: "0M",
            scenario: "an initial TH with a silent final B",
        },
        {
            value: "This",
            expected: "0S",
            scenario: "an initial TH before a vowel",
        },
        { value: "Gnome", expected: "NM", scenario: "a silent initial G" },
        { value: "Pneumonia", expected: "NMN", scenario: "a silent initial P" },
        { value: "Write", expected: "RT", scenario: "a silent initial W" },
        { value: "Whisper", expected: "WSPR", scenario: "WH before a vowel" },
        {
            value: "Why",
            expected: "W",
            scenario: "a word ending in a silent Y after W",
        },
        { value: "Xavier", expected: "SFR", scenario: "an initial X" },
        {
            value: "Xylophone",
            expected: "SLFN",
            scenario: "an initial X with PH inside",
        },
        { value: "Zebra", expected: "SBR", scenario: "Z as S" },
        { value: "Queen", expected: "KN", scenario: "QU as K" },
        { value: "Cheese", expected: "XS", scenario: "CH as X" },
        { value: "Celt", expected: "SLT", scenario: "C before E" },
        { value: "Dodge", expected: "TJ", scenario: "DG before E" },
        { value: "Joke", expected: "JK", scenario: "J as J" },
        { value: "Lamp", expected: "LMP", scenario: "a pronounced P" },
        { value: "Lamb", expected: "LM", scenario: "a silent final B after M" },
        {
            value: "Comb",
            expected: "KM",
            scenario: "a silent final B after M with C as K",
        },
        { value: "Back", expected: "BK", scenario: "CK as K" },
        { value: "Ratio", expected: "RX", scenario: "TIO as X" },
        { value: "Match", expected: "MX", scenario: "TCH as X" },
        { value: "Phone", expected: "FN", scenario: "PH as F" },
        { value: "Photo", expected: "FT", scenario: "PH before a vowel" },
        { value: "Ship", expected: "XP", scenario: "SH as X" },
        { value: "Shell", expected: "XL", scenario: "an initial SH" },
        { value: "Chat", expected: "XT", scenario: "an initial CH" },
        { value: "Yellow", expected: "YL", scenario: "Y before a vowel" },
        { value: "Spatial", expected: "SPXL", scenario: "TIA as X" },
        {
            value: "Sign",
            expected: "SN",
            scenario: "a silent G before a final N",
        },
        { value: "School", expected: "SKL", scenario: "SCH as SK" },
        { value: "Edge", expected: "EJ", scenario: "a soft G before E" },
        { value: "Taxi", expected: "TKS", scenario: "X inside a word as KS" },
        { value: "Gym", expected: "JM", scenario: "a soft G before Y" },
        { value: "Gin", expected: "JN", scenario: "a soft G before I" },
        { value: "Gate", expected: "KT", scenario: "a hard G before A" },
        { value: "Knight", expected: "NT", scenario: "GH before a consonant" },
    ])("encodes $scenario", ({ value, expected }) => {
        expect(getMetaphone(value)).toBe(expected);
    });

    it.each([
        { value: "", scenario: "an empty string" },
        { value: "123", scenario: "digits only" },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(getMetaphone(value)).toBeUndefined();
    });
});

describe("getMetaphone silent letters", () => {
    it.each([
        { scenario: "a silent GH before T", value: "Knight", expected: "NT" },
        {
            scenario: "an H at the start of a word",
            value: "Hello",
            expected: "HL",
        },
        {
            scenario: "an H between two vowels",
            value: "ahead",
            expected: "AHT",
        },
        {
            scenario: "a silent H after G before a vowel",
            value: "Ghost",
            expected: "KST",
        },
    ])("encodes $scenario", ({ value, expected }) => {
        expect(getMetaphone(value)).toBe(expected);
    });
});
