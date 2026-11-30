import { describe, expect, it } from "vitest";
import { toFilename } from "./to-filename.js";

describe("toFilename", () => {
    it("replaces reserved and control characters and collapses each run", () => {
        expect(toFilename("report.txt")).toBe("report.txt");
        expect(toFilename("a<b>c")).toBe("a-b-c");
        expect(toFilename("a<<b")).toBe("a-b");
        expect(toFilename("a/b\\c")).toBe("a-b-c");
        expect(toFilename("a\u0000b")).toBe("a-b");
        expect(toFilename("my--file")).toBe("my--file");
    });

    it("trims trailing dots and spaces and replaces an empty result", () => {
        expect(toFilename("file.")).toBe("file");
        expect(toFilename("file ")).toBe("file");
        expect(toFilename("file. ")).toBe("file");
        expect(toFilename("...")).toBe("_");
        expect(toFilename("")).toBe("_");
        expect(toFilename(".gitignore")).toBe(".gitignore");
    });

    it("suffixes Windows reserved device names, including an extension", () => {
        expect(toFilename("CON")).toBe("CON_");
        expect(toFilename("con.txt")).toBe("con_.txt");
        expect(toFilename("Con.Txt")).toBe("Con_.Txt");
        expect(toFilename("PRN")).toBe("PRN_");
        expect(toFilename("AUX")).toBe("AUX_");
        expect(toFilename("NUL")).toBe("NUL_");
        expect(toFilename("COM1")).toBe("COM1_");
        expect(toFilename("COM10")).toBe("COM10");
        expect(toFilename("LPT3.doc")).toBe("LPT3_.doc");
        expect(toFilename("AUX.")).toBe("AUX_");
    });

    it("limits the grapheme length and repairs a reserved slice", () => {
        expect(toFilename({ value: "CON", maximumLength: 3 })).toBe("CO_");
        expect(toFilename({ value: "hello.txt", replacement: "_" })).toBe(
            "hello.txt",
        );
        expect(toFilename({ value: "a<>b", replacement: "<" })).toBe("ab");
    });

    it("rejects a length below 1 and a non-string replacement", () => {
        expect(() => toFilename({ value: "a", maximumLength: 0 })).toThrow(
            RangeError,
        );
        expect(() => toFilename({ value: "a", maximumLength: -1 })).toThrow(
            RangeError,
        );
        expect(() =>
            toFilename({ value: "a", replacement: 1 as never }),
        ).toThrow(TypeError);
    });

    it("returns undefined for a non-string", () => {
        expect(toFilename(1 as never)).toBeUndefined();
        expect(toFilename({ value: 1 as never })).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toFilename(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "_",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "e\u0301",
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
        expect(toFilename(input)).toEqual(expected);
    });
});

describe("toFilename trailing reserved characters and length", () => {
    it.each([
        {
            value: "name?",
            options: {},
            expected: "name-",
            scenario: "a reserved character at the end",
        },
        {
            value: "abcdefghij",
            options: { maximumLength: 5 },
            expected: "abcde",
            scenario: "a name longer than the maximum",
        },
        {
            value: "ab. cde",
            options: { maximumLength: 3 },
            expected: "ab",
            scenario: "a cut that ends in a dot",
        },
        {
            value: "CONSOLE",
            options: { maximumLength: 3 },
            expected: "CO_",
            scenario: "a cut that lands on a reserved device name",
        },
        {
            value: "a.b",
            options: { maximumLength: 3 },
            expected: "a.b",
            scenario: "a name exactly at the maximum",
        },
        {
            value: "CON.txt",
            options: {},
            expected: "CON_.txt",
            scenario: "a reserved device name with an extension",
        },
    ])("returns $expected for $scenario", ({ value, options, expected }) => {
        expect(toFilename({ value, ...options })).toBe(expected);
    });
});

describe("toFilename cut that leaves nothing", () => {
    it("returns an underscore when the cut keeps only dots", () => {
        expect(toFilename({ value: "..abc", maximumLength: 2 })).toBe("_");
    });
});

describe("toFilename reserved names", () => {
    it("adds the replacement to a reserved device name", () => {
        expect(toFilename({ value: "con.txt", replacement: "_" })).toBe(
            "con_.txt",
        );
    });
});
