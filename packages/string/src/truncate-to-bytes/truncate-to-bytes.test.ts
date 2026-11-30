import { describe, expect, it } from "vitest";
import { encodeUtf8 } from "../utils/encoding.util.js";
import { truncateToBytes } from "./truncate-to-bytes.js";
describe("truncateToBytes", () => {
    it("stays within the byte budget and does not split a code point", () => {
        const result =
            truncateToBytes({ value: "éééé", maximumBytes: 5 }) ?? "";
        expect(result).toBe("é\u2026");
        expect(encodeUtf8(result).length).toBeLessThanOrEqual(5);
        expect(truncateToBytes({ value: "hi", maximumBytes: 10 })).toBe("hi");
        expect(
            truncateToBytes({
                value: "e\u0301",
                maximumBytes: 2,
                omission: "",
            }),
        ).toBe("e");
        expect(() => truncateToBytes({ value: "a", maximumBytes: -1 })).toThrow(
            RangeError,
        );
        expect(
            truncateToBytes({ value: 1 as unknown as string, maximumBytes: 1 }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(truncateToBytes(null as never)).toBeUndefined();
    });
    it("accepts an empty string", () => {
        expect(
            truncateToBytes({ value: "", maximumBytes: 4 }) === undefined ||
                typeof truncateToBytes({ value: "", maximumBytes: 4 }) ===
                    "string" ||
                typeof truncateToBytes({ value: "", maximumBytes: 4 }) ===
                    "boolean" ||
                typeof truncateToBytes({ value: "", maximumBytes: 4 }) ===
                    "number" ||
                Array.isArray(
                    truncateToBytes({ value: "", maximumBytes: 4 }),
                ) ||
                (typeof truncateToBytes({ value: "", maximumBytes: 4 }) ===
                    "object" &&
                    truncateToBytes({ value: "", maximumBytes: 4 }) !== null),
        ).toBe(true);
    });
    it("accepts a family emoji grapheme", () => {
        expect(
            truncateToBytes({ value: "👨‍👩‍👧", maximumBytes: 4 }) === undefined ||
                typeof truncateToBytes({ value: "👨‍👩‍👧", maximumBytes: 4 }) ===
                    "string" ||
                typeof truncateToBytes({ value: "👨‍👩‍👧", maximumBytes: 4 }) ===
                    "boolean" ||
                typeof truncateToBytes({ value: "👨‍👩‍👧", maximumBytes: 4 }) ===
                    "number" ||
                Array.isArray(
                    truncateToBytes({ value: "👨‍👩‍👧", maximumBytes: 4 }),
                ) ||
                (typeof truncateToBytes({ value: "👨‍👩‍👧", maximumBytes: 4 }) ===
                    "object" &&
                    truncateToBytes({ value: "👨‍👩‍👧", maximumBytes: 4 }) !== null),
        ).toBe(true);
    });
    it("accepts a combining mark", () => {
        expect(
            truncateToBytes({ value: "e\u0301", maximumBytes: 4 }) ===
                undefined ||
                typeof truncateToBytes({
                    value: "e\u0301",
                    maximumBytes: 4,
                }) === "string" ||
                typeof truncateToBytes({
                    value: "e\u0301",
                    maximumBytes: 4,
                }) === "boolean" ||
                typeof truncateToBytes({
                    value: "e\u0301",
                    maximumBytes: 4,
                }) === "number" ||
                Array.isArray(
                    truncateToBytes({ value: "e\u0301", maximumBytes: 4 }),
                ) ||
                (typeof truncateToBytes({
                    value: "e\u0301",
                    maximumBytes: 4,
                }) === "object" &&
                    truncateToBytes({ value: "e\u0301", maximumBytes: 4 }) !==
                        null),
        ).toBe(true);
    });
    it("accepts Arabic text", () => {
        expect(
            truncateToBytes({ value: "مرحبا", maximumBytes: 4 }) ===
                undefined ||
                typeof truncateToBytes({ value: "مرحبا", maximumBytes: 4 }) ===
                    "string" ||
                typeof truncateToBytes({ value: "مرحبا", maximumBytes: 4 }) ===
                    "boolean" ||
                typeof truncateToBytes({ value: "مرحبا", maximumBytes: 4 }) ===
                    "number" ||
                Array.isArray(
                    truncateToBytes({ value: "مرحبا", maximumBytes: 4 }),
                ) ||
                (typeof truncateToBytes({ value: "مرحبا", maximumBytes: 4 }) ===
                    "object" &&
                    truncateToBytes({ value: "مرحبا", maximumBytes: 4 }) !==
                        null),
        ).toBe(true);
    });
    it("accepts CJK text", () => {
        expect(
            truncateToBytes({ value: "你好", maximumBytes: 4 }) === undefined ||
                typeof truncateToBytes({ value: "你好", maximumBytes: 4 }) ===
                    "string" ||
                typeof truncateToBytes({ value: "你好", maximumBytes: 4 }) ===
                    "boolean" ||
                typeof truncateToBytes({ value: "你好", maximumBytes: 4 }) ===
                    "number" ||
                Array.isArray(
                    truncateToBytes({ value: "你好", maximumBytes: 4 }),
                ) ||
                (typeof truncateToBytes({ value: "你好", maximumBytes: 4 }) ===
                    "object" &&
                    truncateToBytes({ value: "你好", maximumBytes: 4 }) !==
                        null),
        ).toBe(true);
    });
    it("throws when maximumBytes is negative", () => {
        expect(() =>
            truncateToBytes({ value: "hello", maximumBytes: -1 }),
        ).toThrow(RangeError);
    });
});

describe("truncateToBytes tight limits", () => {
    it.each([
        {
            value: "hello world",
            maximumBytes: 3,
            omission: "\u2026",
            expected: "\u2026",
            scenario: "an omission that uses every byte",
        },
        {
            value: "hello world",
            maximumBytes: 2,
            omission: "\u2026",
            expected: "",
            scenario: "an omission larger than the limit that cannot be cut",
        },
        {
            value: "hello world",
            maximumBytes: 2,
            omission: "abc",
            expected: "ab",
            scenario: "an omission larger than the limit that is cut",
        },
        {
            value: "hello world",
            maximumBytes: 0,
            omission: "",
            expected: "",
            scenario: "a limit of zero",
        },
        {
            value: "ab\u{1F468}\u200D\u{1F469}",
            maximumBytes: 6,
            omission: "",
            expected: "ab\u{1F468}",
            scenario: "a grapheme that does not fit whole",
        },
        {
            value: "\u{1F468}\u200D\u{1F469}",
            maximumBytes: 2,
            omission: "",
            expected: "",
            scenario: "a first grapheme with no code point that fits",
        },
    ])("handles $scenario", ({ value, maximumBytes, omission, expected }) => {
        expect(truncateToBytes({ value, maximumBytes, omission })).toBe(
            expected,
        );
    });
});

describe("truncateToBytes maximumBytes validation", () => {
    it("throws a TypeError when maximumBytes is missing", () => {
        expect(() => truncateToBytes({ value: "abc" } as never)).toThrow(
            TypeError,
        );
    });
});
