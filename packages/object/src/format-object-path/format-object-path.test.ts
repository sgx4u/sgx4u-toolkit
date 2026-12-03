import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { parseObjectPath } from "../parse-object-path/parse-object-path.js";
import type { FormatObjectPathArgumentsType } from "./format-object-path.type.js";
import { formatObjectPath } from "./format-object-path.js";

describe("formatObjectPath", () => {
    it("formats a dot path and a JSON Pointer", () => {
        expect(formatObjectPath({ segments: ["a", "b", 0] })).toBe("a.b[0]");
        expect(
            formatObjectPath({
                segments: ["a", "b"],
                pathStyle: "json-pointer",
            }),
        ).toBe("/a/b");
        expect(
            formatObjectPath({
                segments: ["a", "b"],
                pathDelimiter: "/",
            }),
        ).toBe("a/b");
    });

    it("round-trips string segments and pointer indexes", () => {
        const segments = parseObjectPath("a.b.c");
        expect(segments).toEqual(["a", "b", "c"]);
        expect(
            parseObjectPath(
                formatObjectPath({ segments: segments ?? [] }) ?? "",
            ),
        ).toEqual(segments);
        expect(
            parseObjectPath({
                path:
                    formatObjectPath({
                        segments: ["a", 0],
                        pathStyle: "json-pointer",
                    }) ?? "",
                pathStyle: "json-pointer",
            }),
        ).toEqual(["a", 0]);
        expect(parseObjectPath("a.b[0]")).toEqual(["a", "b", 0]);
    });

    it.each([
        { scenario: "an empty list", segments: [], expected: "" },
        { scenario: "a leading number", segments: [0, "a"], expected: "[0].a" },
        {
            scenario: "consecutive numbers",
            segments: ["a", 0, 1],
            expected: "a[0][1]",
        },
        {
            scenario: "a key with the delimiter",
            segments: ["a.b", "c"],
            expected: "a\\.b.c",
        },
        {
            scenario: "a key with brackets",
            segments: ["a[0]"],
            expected: "a\\[0\\]",
        },
        {
            scenario: "a key with a backslash",
            segments: ["a\\b"],
            expected: "a\\\\b",
        },
        { scenario: "a numeric-looking key", segments: ["10"], expected: "10" },
        {
            scenario: "a negative number",
            segments: ["a", -1],
            expected: "a[-1]",
        },
    ])("formats $scenario", ({ segments, expected }) => {
        expect(formatObjectPath({ segments })).toBe(expected);
    });

    it("escapes a custom multi-character delimiter", () => {
        expect(
            formatObjectPath({ segments: ["a::b", "c"], pathDelimiter: "::" }),
        ).toBe("a\\::b::c");
    });

    it.each([
        { scenario: "a plain list", segments: ["a", "b", 3, "c"] },
        {
            scenario: "keys that need escaping",
            segments: ["a.b", "c[0]", "d\\e"],
        },
        {
            scenario: "leading and consecutive indexes",
            segments: [0, 1, "a", 2],
        },
        {
            scenario: "a key that looks like an index with padding",
            segments: ["a", "01"],
        },
        { scenario: "unicode keys", segments: ["héllo", "日本", "😀"] },
    ])("parses back what it formats for $scenario", ({ segments }) => {
        const text = formatObjectPath({ segments });

        expect(parseObjectPath(text ?? "")).toEqual(segments);
    });

    it("does not change the segments it receives", () => {
        const segments = ["a", 0];

        formatObjectPath({ segments });

        expect(segments).toEqual(["a", 0]);
    });

    it("returns undefined when a segment is a symbol or an infinite number", () => {
        expect(
            formatObjectPath({
                segments: [
                    Symbol("a"),
                ] as unknown as FormatObjectPathArgumentsType["segments"],
            }),
        ).toBeUndefined();
        expect(
            formatObjectPath({ segments: [Number.POSITIVE_INFINITY] }),
        ).toBeUndefined();
        expect(
            formatObjectPath({
                segments: [Number.NEGATIVE_INFINITY],
                pathStyle: "json-pointer",
            }),
        ).toBeUndefined();
    });

    it("returns undefined when segments is not an array or a segment is invalid", () => {
        expect(
            formatObjectPath({
                segments:
                    "a" as unknown as FormatObjectPathArgumentsType["segments"],
            }),
        ).toBeUndefined();
        expect(
            formatObjectPath({
                segments: ["a", Number.NaN],
            }),
        ).toBeUndefined();
    });

    it("throws when pathStyle or pathDelimiter is invalid", () => {
        expect(() =>
            formatObjectPath({
                segments: ["a"],
                pathStyle: "bad",
            } as unknown as FormatObjectPathArgumentsType),
        ).toThrow(
            'formatObjectPath: expected "pathStyle" to be "dot" or "json-pointer", but received "bad".',
        );
        expect(() =>
            formatObjectPath({ segments: ["a"], pathDelimiter: "" }),
        ).toThrow(
            'formatObjectPath: expected "pathDelimiter" to be a non-empty string, but received "".',
        );
    });
});

describe("formatObjectPath segments that cannot be written", () => {
    it.each([
        { scenario: "a symbol", segment: Symbol("key") },
        { scenario: "a boolean", segment: true },
        { scenario: "NaN", segment: Number.NaN },
        { scenario: "Infinity", segment: Number.POSITIVE_INFINITY },
    ])("returns undefined for $scenario in either style", ({ segment }) => {
        const segments = ["a", segment] as never;
        expect(
            formatObjectPath({ segments, pathStyle: "json-pointer" }),
        ).toBeUndefined();
        expect(
            formatObjectPath({ segments, pathStyle: "dot" }),
        ).toBeUndefined();
    });
});

describe("formatObjectPath empty segments and delimiter-like endings", () => {
    it.each([
        { scenario: "only an empty key", segments: [""], expected: "[]" },
        {
            scenario: "a leading empty key",
            segments: ["", "a"],
            expected: "[].a",
        },
        {
            scenario: "a trailing empty key",
            segments: ["a", ""],
            expected: "a[]",
        },
        {
            scenario: "an empty key between keys",
            segments: ["a", "", "b"],
            expected: "a[].b",
        },
        {
            scenario: "an empty key after an index",
            segments: [0, ""],
            expected: "[0][]",
        },
        {
            scenario: "two empty keys",
            segments: ["", ""],
            expected: "[][]",
        },
    ])("writes $scenario as brackets", ({ segments, expected }) => {
        expect(formatObjectPath({ segments })).toBe(expected);
        expect(parseObjectPath(expected)).toEqual(segments);
    });

    it("writes an empty key in a JSON Pointer as an empty token", () => {
        expect(
            formatObjectPath({
                segments: ["", "a"],
                pathStyle: "json-pointer",
            }),
        ).toBe("//a");
    });

    it("keeps a key that ends in the start of the delimiter apart from the delimiter", () => {
        const segments = ["a:", "b"];
        const text = formatObjectPath({ segments, pathDelimiter: "::" });

        expect(text).toBe("a\\:::b");
        expect(
            parseObjectPath({ path: text ?? "", pathDelimiter: "::" }),
        ).toEqual(segments);
    });

    it("escapes each overlapping delimiter start in a key", () => {
        const segments = ["a:::b"];
        const text = formatObjectPath({ segments, pathDelimiter: "::" });

        expect(text).toBe("a\\:\\::b");
        expect(
            parseObjectPath({ path: text ?? "", pathDelimiter: "::" }),
        ).toEqual(segments);
    });

    it.each([".", "::", "->", "/", "|", " ", "x"])(
        "parses back every list of keys and indexes it formats with the delimiter %j",
        (pathDelimiter) => {
            const characters = fc.constantFrom(
                "a",
                "0",
                "1",
                pathDelimiter.charAt(0),
                pathDelimiter.charAt(pathDelimiter.length - 1),
                "[",
                "]",
                "\\",
                "~",
                "",
            );
            const segment = fc.oneof(
                fc.string({ maxLength: 4, unit: characters }),
                fc.nat(20),
            );

            fc.assert(
                fc.property(fc.array(segment, { maxLength: 5 }), (segments) => {
                    const text = formatObjectPath({ segments, pathDelimiter });
                    const expected = segments.map((entry) =>
                        typeof entry === "string" &&
                        /^(0|[1-9]\d*)$/.test(entry)
                            ? Number(entry)
                            : entry,
                    );

                    expect(
                        parseObjectPath({ path: text ?? "", pathDelimiter }),
                    ).toEqual(expected);
                }),
                { numRuns: 300, seed: 20_261_203 },
            );
        },
    );
});
