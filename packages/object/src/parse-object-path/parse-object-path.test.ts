import { describe, expect, it } from "vitest";
import type { ParseObjectPathArgumentsType } from "./parse-object-path.type.js";
import { parseObjectPath } from "./parse-object-path.js";

describe("parseObjectPath", () => {
    it("parses a dot path, including an empty path", () => {
        expect(parseObjectPath("a.b.0.c")).toEqual(["a", "b", 0, "c"]);
        expect(parseObjectPath("")).toEqual([]);
        expect(parseObjectPath("a.b[0].c")).toEqual(["a", "b", 0, "c"]);
        expect(parseObjectPath("a[0][1]")).toEqual(["a", 0, 1]);
    });

    it("returns undefined for illegal text and for a non-path argument", () => {
        expect(parseObjectPath("a..b")).toBeUndefined();
        expect(parseObjectPath(".")).toBeUndefined();
        expect(parseObjectPath(1 as unknown as string)).toBeUndefined();
        expect(
            parseObjectPath({ path: "a.b", extra: true } as unknown as string),
        ).toBeUndefined();
        expect(
            parseObjectPath({
                path: 1,
            } as unknown as ParseObjectPathArgumentsType),
        ).toBeUndefined();
    });

    it.each([
        {
            scenario: "an escaped delimiter",
            path: "a\\.b.c",
            expected: ["a.b", "c"],
        },
        {
            scenario: "an escaped backslash",
            path: "a\\\\b",
            expected: ["a\\b"],
        },
        { scenario: "escaped brackets", path: "a\\[0\\]", expected: ["a[0]"] },
        {
            scenario: "a bracket segment with text",
            path: "a[b c].d",
            expected: ["a", "b c", "d"],
        },
        {
            scenario: "an escaped bracket inside brackets",
            path: "a[b\\]c]",
            expected: ["a", "b]c"],
        },
        {
            scenario: "a bracket at the start",
            path: "[0].a",
            expected: [0, "a"],
        },
        {
            scenario: "consecutive brackets",
            path: "[0][1][2]",
            expected: [0, 1, 2],
        },
        { scenario: "a canonical index", path: "a.10", expected: ["a", 10] },
        {
            scenario: "a zero-padded index kept as text",
            path: "a.01",
            expected: ["a", "01"],
        },
        {
            scenario: "a negative index kept as text",
            path: "a.-1",
            expected: ["a", "-1"],
        },
        {
            scenario: "an unsafe integer kept as text",
            path: "a.9007199254740993",
            expected: ["a", "9007199254740993"],
        },
        { scenario: "a single key", path: "a", expected: ["a"] },
    ])("parses $scenario", ({ path, expected }) => {
        expect(parseObjectPath(path)).toEqual(expected);
    });

    it.each([
        { scenario: "a trailing delimiter", path: "a." },
        { scenario: "a leading delimiter", path: ".a" },
        { scenario: "a trailing backslash", path: "a\\" },
        { scenario: "an unclosed bracket", path: "a[0" },
        { scenario: "an unopened closing bracket", path: "a]" },
        { scenario: "a trailing backslash inside brackets", path: "a[b\\" },
        {
            scenario: "a delimiter after a bracket-less empty segment",
            path: "a[0]..b",
        },
        {
            scenario: "a lone bracket pair at the end followed by a delimiter",
            path: "a[0].",
        },
    ])("returns undefined for $scenario", ({ path }) => {
        expect(parseObjectPath(path)).toBeUndefined();
    });

    it("uses a custom delimiter and treats the dot as ordinary text", () => {
        expect(parseObjectPath({ path: "a.b/c", pathDelimiter: "/" })).toEqual([
            "a.b",
            "c",
        ]);
        expect(
            parseObjectPath({ path: "a::b::c", pathDelimiter: "::" }),
        ).toEqual(["a", "b", "c"]);
        expect(
            parseObjectPath({ path: "a\\::b", pathDelimiter: "::" }),
        ).toEqual(["a::b"]);
    });

    it("parses the options form with a pointer or a delimiter", () => {
        expect(
            parseObjectPath({
                path: "/a/b/0",
                pathStyle: "json-pointer",
            }),
        ).toEqual(["a", "b", 0]);
        expect(parseObjectPath({ path: "a/b", pathDelimiter: "/" })).toEqual([
            "a",
            "b",
        ]);
    });

    it("throws when the options form has an unknown pathStyle or an empty delimiter", () => {
        expect(() =>
            parseObjectPath({
                path: "a.b",
                pathStyle: "bad",
            } as unknown as ParseObjectPathArgumentsType),
        ).toThrow(
            'parseObjectPath: expected "pathStyle" to be "dot" or "json-pointer", but received "bad".',
        );
        expect(() => parseObjectPath({ path: "a", pathDelimiter: "" })).toThrow(
            RangeError,
        );
        expect(parseObjectPath("a..b")).toBeUndefined();
    });
});
