import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { getScripts, isMixedScript } from "../index.js";

describe("getScripts", () => {
    it("returns the script of a single-script string", () => {
        expect(getScripts("hello")).toEqual(["Latin"]);
        expect(getScripts("hello")).toEqual(["Latin"]);
        expect(getScripts("привет")).toEqual(["Cyrillic"]);
        expect(getScripts("東京")).toEqual(["Han"]);
    });

    it("returns the scripts of a japanese string and ignores common characters", () => {
        expect(getScripts("ねガ")).toEqual(["Hiragana", "Katakana"]);
        expect(getScripts("")).toEqual([]);
        expect(getScripts("123")).toEqual([]);
        expect(getScripts("café")).toEqual(["Latin"]);
        expect(getScripts("e\u0301")).toEqual(["Latin"]);
    });

    it("lists every explicit script when the string is mixed", () => {
        expect(getScripts("helloпривет").sort()).toEqual(["Cyrillic", "Latin"]);
    });

    it("does not throw for a lone surrogate", () => {
        expect(getScripts("\uD800")).toEqual([]);
    });

    it("throws TypeError when text is not a string", () => {
        expect(() => getScripts(1 as unknown as string)).toThrow(TypeError);
    });

    it("does not throw for any string, including a lone surrogate", () => {
        fc.assert(
            fc.property(fc.string({ maxLength: 24 }), (text) => {
                expect(() => getScripts(`${text}\uD800`)).not.toThrow();
                expect(() => isMixedScript(`${text}\uDFFF`)).not.toThrow();
                const scripts = getScripts(text);
                expect(scripts).toEqual([...scripts].sort());
            }),
            { seed: 20261130 },
        );
    });
});
