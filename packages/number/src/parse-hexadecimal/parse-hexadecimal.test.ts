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
