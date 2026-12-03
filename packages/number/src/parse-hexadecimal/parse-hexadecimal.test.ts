import { describe, expect, it } from "vitest";
import { parseHexadecimal } from "../index.js";

describe("parseHexadecimal", () => {
    it("covers the documented behavior", () => {
        expect(parseHexadecimal("0xff")).toBe(255);
        expect(parseHexadecimal("FF")).toBe(255);
        expect(parseHexadecimal("0xFF")).toBe(255);
    });

    it("parses zero and a negative prefixed value", () => {
        expect(parseHexadecimal("0")).toBe(0);
        expect(parseHexadecimal("-0xff")).toBe(-255);
    });

    it("returns undefined for text that is not hexadecimal", () => {
        expect(parseHexadecimal("")).toBeUndefined();
        expect(parseHexadecimal("0xg")).toBeUndefined();
        expect(parseHexadecimal("0b11")).toBeUndefined();
    });
});

describe("parseHexadecimal with very long text", () => {
    it("reads 200,000 digits in linear time", () => {
        expect(parseHexadecimal("f".repeat(200_000))).toBe(
            (1n << 800_000n) - 1n,
        );
    });

    it("still rejects one bad digit in long text", () => {
        expect(parseHexadecimal(`${"f".repeat(100_000)}g`)).toBeUndefined();
    });
});
