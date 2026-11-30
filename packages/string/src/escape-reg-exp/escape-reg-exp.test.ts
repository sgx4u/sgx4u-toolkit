import { afterEach, describe, expect, it } from "vitest";
import { escapeRegExp, escapeRegExpFallback } from "./escape-reg-exp.js";

const nativeFixtures: ReadonlyArray<readonly [string, string]> = [
    ["", ""],
    ["a", "\\x61"],
    ["1", "\\x31"],
    ["foo.bar", "\\x66oo\\.bar"],
    [" ", "\\x20"],
    ["$", "\\$"],
    ["/", "\\/"],
    ["\n", "\\n"],
    ["-", "\\x2d"],
    ["é", "é"],
    ["\uD800", "\\ud800"],
    ["hello world", "\\x68ello\\x20world"],
];

describe("escapeRegExp", () => {
    it("matches the saved ES2025 fixtures and the native method", () => {
        for (const [value, expected] of nativeFixtures) {
            expect(escapeRegExpFallback(value)).toBe(expected);
            expect(escapeRegExp(value)).toBe(expected);
        }
        expect(escapeRegExp(null)).toBeUndefined();
        const nativeEscape = (RegExp as { escape?: (value: string) => string })
            .escape;
        if (typeof nativeEscape === "function") {
            const samples = ["a+b", "\t", "\b", "_", "\u00A0", "\u2028", "😀"];
            for (let codePoint = 0; codePoint < 128; codePoint += 1) {
                const character = String.fromCodePoint(codePoint);
                samples.push(character, `x${character}`);
            }
            for (const sample of samples) {
                expect(escapeRegExp(sample)).toBe(nativeEscape(sample));
                expect(escapeRegExpFallback(sample)).toBe(nativeEscape(sample));
            }
        }
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(escapeRegExp(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "\\x65\u0301",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(escapeRegExp(input)).toEqual(expected);
    });
});

describe("escapeRegExp with a RegExp.escape implementation", () => {
    const regExpWithEscape = RegExp as unknown as { escape?: unknown };
    const originalDescriptor = Object.getOwnPropertyDescriptor(
        RegExp,
        "escape",
    );

    afterEach(() => {
        if (originalDescriptor === undefined) {
            delete regExpWithEscape.escape;
        } else {
            Object.defineProperty(RegExp, "escape", originalDescriptor);
        }
    });

    it("returns what the native function returns", () => {
        Object.defineProperty(RegExp, "escape", {
            value: () => "native-result",
            configurable: true,
            writable: true,
        });
        expect(escapeRegExp("a")).toBe("native-result");
    });

    it("falls back to the ES2025 algorithm when the native function returns a non-string", () => {
        Object.defineProperty(RegExp, "escape", {
            value: () => 5,
            configurable: true,
            writable: true,
        });
        expect(escapeRegExp("a.b")).toBe("\\x61\\.b");
    });

    it("uses the ES2025 fallback when the native function is missing", () => {
        Object.defineProperty(RegExp, "escape", {
            value: undefined,
            configurable: true,
            writable: true,
        });
        expect(escapeRegExp("a.b")).toBe("\\x61\\.b");
        expect(escapeRegExp("a.b")).toBe(escapeRegExpFallback("a.b"));
    });
});

describe("escapeRegExpFallback line terminators", () => {
    it.each([
        { value: "\uFEFF", expected: "\\ufeff", scenario: "a byte order mark" },
        { value: "\u2028", expected: "\\u2028", scenario: "a line separator" },
        {
            value: "\u2029",
            expected: "\\u2029",
            scenario: "a paragraph separator",
        },
    ])("escapes $scenario", ({ value, expected }) => {
        expect(escapeRegExpFallback(value)).toBe(expected);
    });
});
