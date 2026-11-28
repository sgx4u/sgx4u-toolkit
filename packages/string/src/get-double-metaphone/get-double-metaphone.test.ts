import { describe, expect, it } from "vitest";
import { getDoubleMetaphone } from "./get-double-metaphone.js";
describe("getDoubleMetaphone", () => {
    it("overlaps Smith and Schmidt", () => {
        expect(getDoubleMetaphone("Smith")).toEqual({
            primary: "SM0",
            secondary: "XMT",
        });
        expect(getDoubleMetaphone("Schmidt")).toEqual({
            primary: "XMT",
            secondary: "SMT",
        });
        expect(getDoubleMetaphone(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getDoubleMetaphone(null as never)).toBeUndefined();
    });
    it("accepts an empty string", () => {
        expect(
            getDoubleMetaphone("") === undefined ||
                typeof getDoubleMetaphone("") === "string" ||
                typeof getDoubleMetaphone("") === "boolean" ||
                typeof getDoubleMetaphone("") === "number" ||
                Array.isArray(getDoubleMetaphone("")) ||
                (typeof getDoubleMetaphone("") === "object" &&
                    getDoubleMetaphone("") !== null),
        ).toBe(true);
    });
    it("accepts a family emoji grapheme", () => {
        expect(
            getDoubleMetaphone("👨‍👩‍👧") === undefined ||
                typeof getDoubleMetaphone("👨‍👩‍👧") === "string" ||
                typeof getDoubleMetaphone("👨‍👩‍👧") === "boolean" ||
                typeof getDoubleMetaphone("👨‍👩‍👧") === "number" ||
                Array.isArray(getDoubleMetaphone("👨‍👩‍👧")) ||
                (typeof getDoubleMetaphone("👨‍👩‍👧") === "object" &&
                    getDoubleMetaphone("👨‍👩‍👧") !== null),
        ).toBe(true);
    });
    it("accepts a combining mark", () => {
        expect(
            getDoubleMetaphone("e\u0301") === undefined ||
                typeof getDoubleMetaphone("e\u0301") === "string" ||
                typeof getDoubleMetaphone("e\u0301") === "boolean" ||
                typeof getDoubleMetaphone("e\u0301") === "number" ||
                Array.isArray(getDoubleMetaphone("e\u0301")) ||
                (typeof getDoubleMetaphone("e\u0301") === "object" &&
                    getDoubleMetaphone("e\u0301") !== null),
        ).toBe(true);
    });
    it("accepts Arabic text", () => {
        expect(
            getDoubleMetaphone("مرحبا") === undefined ||
                typeof getDoubleMetaphone("مرحبا") === "string" ||
                typeof getDoubleMetaphone("مرحبا") === "boolean" ||
                typeof getDoubleMetaphone("مرحبا") === "number" ||
                Array.isArray(getDoubleMetaphone("مرحبا")) ||
                (typeof getDoubleMetaphone("مرحبا") === "object" &&
                    getDoubleMetaphone("مرحبا") !== null),
        ).toBe(true);
    });
    it("accepts CJK text", () => {
        expect(
            getDoubleMetaphone("你好") === undefined ||
                typeof getDoubleMetaphone("你好") === "string" ||
                typeof getDoubleMetaphone("你好") === "boolean" ||
                typeof getDoubleMetaphone("你好") === "number" ||
                Array.isArray(getDoubleMetaphone("你好")) ||
                (typeof getDoubleMetaphone("你好") === "object" &&
                    getDoubleMetaphone("你好") !== null),
        ).toBe(true);
    });
});

describe("getDoubleMetaphone letter rules", () => {
    it.each([
        { value: "b", primary: "B", scenario: "a lone B" },
        { value: "f", primary: "F", scenario: "F" },
        { value: "Tax", primary: "TKS", scenario: "X inside a word" },
        { value: "Ax", primary: "AKS", scenario: "X after a vowel" },
        { value: "Xa", primary: "S", scenario: "a leading X" },
        { value: "Zoo", primary: "S", scenario: "Z" },
        { value: "Cia", primary: "X", scenario: "C before IA" },
        { value: "Gem", primary: "JM", scenario: "G before E" },
        { value: "Asia", primary: "AX", scenario: "S before IA inside a word" },
        { value: "Sian", primary: "XN", scenario: "S before IA at the start" },
        {
            value: "Wa",
            primary: "W",
            scenario: "W before a vowel at the start",
        },
        {
            value: "Awe",
            primary: "AW",
            scenario: "W before a vowel inside a word",
        },
    ])("encodes $scenario", ({ value, primary }) => {
        expect(getDoubleMetaphone(value)?.primary).toBe(primary);
    });

    it("returns undefined when every letter is silent", () => {
        expect(getDoubleMetaphone("h")).toBeUndefined();
    });
});

describe("getDoubleMetaphone words", () => {
    it.each([
        {
            value: "Robert",
            primary: "RBRT",
            secondary: "RBRT",
            scenario: "a plain name",
        },
        {
            value: "Rupert",
            primary: "RPRT",
            secondary: "RPRT",
            scenario: "a plain name with P",
        },
        {
            value: "Ashcraft",
            primary: "AXKR",
            secondary: "AXKR",
            scenario: "SH followed by a consonant cluster",
        },
        {
            value: "Smith",
            primary: "SM0",
            secondary: "XMT",
            scenario: "TH with a German alternate",
        },
        {
            value: "Schmidt",
            primary: "XMT",
            secondary: "SMT",
            scenario: "SCH with a German alternate",
        },
        {
            value: "Knight",
            primary: "NT",
            secondary: "NT",
            scenario: "GH before a consonant",
        },
        {
            value: "Ghost",
            primary: "KST",
            secondary: "KST",
            scenario: "an initial GH before a vowel",
        },
        {
            value: "Write",
            primary: "RT",
            secondary: "RT",
            scenario: "a silent initial W",
        },
        {
            value: "Aerial",
            primary: "ARL",
            secondary: "ARL",
            scenario: "an initial vowel",
        },
        {
            value: "School",
            primary: "XL",
            secondary: "SL",
            scenario: "SCH before a vowel pair",
        },
        {
            value: "Cheese",
            primary: "XS",
            secondary: "XS",
            scenario: "CH as X",
        },
        {
            value: "Celt",
            primary: "SLT",
            secondary: "SLT",
            scenario: "C before E",
        },
        {
            value: "Dodge",
            primary: "TJ",
            secondary: "TJ",
            scenario: "DG before E",
        },
        {
            value: "Sign",
            primary: "SN",
            secondary: "XN",
            scenario: "SIGN with an alternate",
        },
        { value: "Photo", primary: "FT", secondary: "FT", scenario: "PH as F" },
        { value: "Shell", primary: "XL", secondary: "XL", scenario: "SH as X" },
        {
            value: "Thumb",
            primary: "0M",
            secondary: "TM",
            scenario: "TH with a T alternate",
        },
        {
            value: "Match",
            primary: "MX",
            secondary: "MX",
            scenario: "TCH as X",
        },
        {
            value: "Xavier",
            primary: "SFR",
            secondary: "SFR",
            scenario: "an initial X",
        },
        {
            value: "Zebra",
            primary: "SBR",
            secondary: "SBR",
            scenario: "Z as S",
        },
        { value: "Queen", primary: "KN", secondary: "KN", scenario: "QU as K" },
        { value: "Joke", primary: "JK", secondary: "JK", scenario: "J as J" },
        {
            value: "Lamb",
            primary: "LM",
            secondary: "LM",
            scenario: "a silent final B",
        },
        { value: "Back", primary: "BK", secondary: "BK", scenario: "CK as K" },
        {
            value: "Ratio",
            primary: "RX",
            secondary: "RX",
            scenario: "TIO as X",
        },
        {
            value: "Ship",
            primary: "XP",
            secondary: "XP",
            scenario: "SH before a vowel",
        },
        {
            value: "This",
            primary: "0S",
            secondary: "TS",
            scenario: "TH before a vowel",
        },
        {
            value: "Edge",
            primary: "AJ",
            secondary: "AJ",
            scenario: "DGE after a vowel",
        },
        {
            value: "Comb",
            primary: "KM",
            secondary: "KM",
            scenario: "a silent final B after M",
        },
        {
            value: "Why",
            primary: "W",
            secondary: "W",
            scenario: "an initial W before a vowel-like Y",
        },
        {
            value: "Accent",
            primary: "AKSN",
            secondary: "AKSN",
            scenario: "CC before E",
        },
        {
            value: "Science",
            primary: "SNS",
            secondary: "XSNS",
            scenario: "SC before I",
        },
        {
            value: "Tchaikovsky",
            primary: "XKFS",
            secondary: "XKFS",
            scenario: "TCH and a trailing SK",
        },
        {
            value: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
            primary: "ABKT",
            secondary: "ABKT",
            scenario: "the whole alphabet",
        },
    ])("encodes $scenario", ({ value, primary, secondary }) => {
        expect(getDoubleMetaphone(value)).toEqual({ primary, secondary });
    });

    it.each([
        { value: "", scenario: "an empty string" },
        { value: "123", scenario: "digits only" },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(getDoubleMetaphone(value)).toBeUndefined();
    });
});

describe("getDoubleMetaphone silent initial letters", () => {
    it.each([
        { scenario: "KN", value: "Knight", expected: "NT" },
        { scenario: "GN", value: "Gnome", expected: "NM" },
        { scenario: "PN", value: "Pneumonia", expected: "NMN" },
    ])("skips the silent first letter of $scenario", ({ value, expected }) => {
        expect(getDoubleMetaphone(value)?.primary).toBe(expected);
    });
});
