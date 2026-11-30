import { describe, expect, it } from "vitest";
import { measureDisplayWidth } from "../utils/display-width.util.js";
import { truncateToDisplayWidth } from "./truncate-to-display-width.js";
describe("truncateToDisplayWidth", () => {
    it("stays within the column budget", () => {
        const result = truncateToDisplayWidth({
            value: "hello world",
            maximumWidth: 6,
        });
        expect(
            measureDisplayWidth({
                value: result ?? "",
                countAnsiEscapeCodes: false,
            }),
        ).toBeLessThanOrEqual(6);
        expect(truncateToDisplayWidth({ value: "hi", maximumWidth: 5 })).toBe(
            "hi",
        );
        expect(
            truncateToDisplayWidth({ value: "あいう", maximumWidth: 3 }),
        ).toBe("あ…");
        expect(
            truncateToDisplayWidth({
                value: "👋",
                maximumWidth: 1,
                omission: "",
            }),
        ).toBe("");
        expect(truncateToDisplayWidth({ value: "👋", maximumWidth: 1 })).toBe(
            "…",
        );
        expect(() =>
            truncateToDisplayWidth({ value: "a", maximumWidth: -1 }),
        ).toThrow(RangeError);
        expect(
            truncateToDisplayWidth({
                value: 1 as unknown as string,
                maximumWidth: 1,
            }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(truncateToDisplayWidth(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", maximumWidth: 4 },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", maximumWidth: 4 },
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", maximumWidth: 4 },
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", maximumWidth: 4 },
            expected: "مرح…",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", maximumWidth: 4 },
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(truncateToDisplayWidth(input)).toEqual(expected);
    });
    it("throws when maximumWidth is negative", () => {
        expect(() =>
            truncateToDisplayWidth({ value: "hello", maximumWidth: -1 }),
        ).toThrow(RangeError);
    });
});

describe("truncateToDisplayWidth locations", () => {
    it.each([
        { location: "end", expected: "hello w\u2026" },
        { location: "start", expected: "\u2026o world" },
        { location: "middle", expected: "hell\u2026rld" },
    ])("cuts at the $location", ({ location, expected }) => {
        expect(
            truncateToDisplayWidth({
                value: "hello world",
                maximumWidth: 8,
                omission: "\u2026",
                location: location as "end",
            }),
        ).toBe(expected);
    });

    it("keeps only the omission that fits when it is wider than the limit", () => {
        expect(
            truncateToDisplayWidth({
                value: "hello world",
                maximumWidth: 2,
                omission: "\u2026\u2026\u2026",
            }),
        ).toBe("\u2026\u2026");
    });
});
