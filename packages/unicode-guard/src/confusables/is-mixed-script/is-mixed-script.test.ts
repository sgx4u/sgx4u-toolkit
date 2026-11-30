import { describe, expect, it } from "vitest";
import { isMixedScript } from "../index.js";

describe("isMixedScript", () => {
    it("is false for one script, common text, and the highly restrictive sets", () => {
        expect(isMixedScript("hello")).toBe(false);
        expect(isMixedScript("")).toBe(false);
        expect(isMixedScript("123")).toBe(false);
        expect(isMixedScript("café")).toBe(false);
        expect(isMixedScript("ねガ")).toBe(false);
        expect(isMixedScript("東京あ")).toBe(false);
        expect(isMixedScript("hello東京")).toBe(false);
        expect(isMixedScript("helloあ")).toBe(false);
        expect(isMixedScript("hello한글")).toBe(false);
        expect(isMixedScript("helloㄅ")).toBe(false);
        expect(isMixedScript("東京한글")).toBe(false);
    });

    it("is true when scripts mix outside those sets", () => {
        expect(isMixedScript("helloпривет")).toBe(true);
        expect(isMixedScript("helloΩ")).toBe(true);
        expect(isMixedScript("aб")).toBe(true);
    });

    it("does not throw for a lone surrogate", () => {
        expect(isMixedScript("\uD800")).toBe(false);
    });

    it("throws TypeError when text is not a string", () => {
        expect(() => isMixedScript({} as unknown as string)).toThrow(TypeError);
    });
});
