import { describe, expect, it } from "vitest";
import { isUUID } from "./is-uuid.js";
describe("isUUID", () => {
    it("accepts versions, nil, and max", () => {
        expect(isUUID("00000000-0000-0000-0000-000000000000")).toBe(true);
        expect(isUUID("ffffffff-ffff-ffff-ffff-ffffffffffff")).toBe(true);
        expect(
            isUUID({
                value: "00000000-0000-0000-0000-000000000000",
                version: "nil",
            }),
        ).toBe(true);
        expect(
            isUUID({
                value: "550e8400-e29b-41d4-a716-446655440000",
                version: 4,
            }),
        ).toBe(true);
        expect(isUUID("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
        expect(isUUID("{550e8400-e29b-41d4-a716-446655440000}")).toBe(false);
        expect(isUUID(null)).toBe(false);
        expect(() => isUUID({ value: "x", version: 9 as 4 })).toThrow(
            RangeError,
        );
        expect(() => isUUID({ value: "x", version: 0 as 4 })).toThrow(
            RangeError,
        );
        expect(() => isUUID({ value: "x", version: "foo" })).toThrow(
            RangeError,
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isUUID(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: false,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(isUUID(input)).toEqual(expected);
    });
});

describe("isUUID options and variants", () => {
    it.each([
        { version: 9, scenario: "a number above 8" },
        { version: 4.5, scenario: "a fractional number" },
        { version: "v4", scenario: "an unknown string" },
    ])("throws a RangeError for version $scenario", ({ version }) => {
        expect(() =>
            isUUID({
                value: "123e4567-e89b-42d3-a456-426614174000",
                version,
            } as never),
        ).toThrow(RangeError);
    });

    it("throws a TypeError when the version is not a number or string", () => {
        expect(() =>
            isUUID({
                value: "123e4567-e89b-42d3-a456-426614174000",
                version: {},
            } as never),
        ).toThrow(TypeError);
    });

    it.each([
        {
            value: "ffffffff-ffff-ffff-ffff-ffffffffffff",
            expected: true,
            scenario: "the max UUID",
        },
        {
            value: "123e4567-e89b-42d3-a456-426614174000",
            expected: false,
            scenario: "an ordinary UUID",
        },
    ])(
        "returns $expected for $scenario when version is max",
        ({ value, expected }) => {
            expect(isUUID({ value, version: "max" })).toBe(expected);
        },
    );

    it.each([
        {
            value: "urn:uuid:123e4567-e89b-42d3-a456-426614174000",
            options: {},
            expected: false,
            scenario: "a URN that is not allowed",
        },
        {
            value: "urn:uuid:123e4567-e89b-42d3-a456-426614174000",
            options: { allowURN: true },
            expected: true,
            scenario: "an allowed URN",
        },
        {
            value: "URN:UUID:123e4567-e89b-42d3-a456-426614174000",
            options: { allowURN: true },
            expected: true,
            scenario: "an allowed URN in capitals",
        },
        {
            value: "123e4567-e89b-42d3-8456-426614174000",
            options: {},
            expected: true,
            scenario: "variant 8",
        },
        {
            value: "123e4567-e89b-42d3-9456-426614174000",
            options: {},
            expected: true,
            scenario: "variant 9",
        },
        {
            value: "123e4567-e89b-42d3-b456-426614174000",
            options: {},
            expected: true,
            scenario: "variant b",
        },
        {
            value: "123e4567-e89b-42d3-c456-426614174000",
            options: {},
            expected: false,
            scenario: "variant c",
        },
    ])("returns $expected for $scenario", ({ value, options, expected }) => {
        expect(isUUID({ value, ...options })).toBe(expected);
    });
});
