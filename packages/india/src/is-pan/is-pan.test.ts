import { describe, expect, it } from "vitest";
import { isPan, parsePan } from "../index.js";

describe("isPan", () => {
    it("accepts a PAN in either letter case and with surrounding space", () => {
        expect(isPan("ABCPD1234F")).toBe(true);
        expect(isPan(" abcpd1234f\n")).toBe(true);
    });

    it("rejects an unknown holder letter and a wrong shape", () => {
        expect(isPan("ABCDD1234F")).toBe(false);
        expect(isPan("ABCPD1234")).toBe(false);
        expect(isPan("ABCPD12345")).toBe(false);
        expect(isPan("ABCPD1234FF")).toBe(false);
    });

    it("rejects a non-ASCII letter that would uppercase to an ASCII one", () => {
        // "\u017f" is the long s. Uppercased it is "S".
        expect(isPan("AB\u017fPD1234F")).toBe(false);
        expect(parsePan("AB\u017fPD1234F")).toBeUndefined();
        expect(isPan("\uff21\uff22\uff23\uff30\uff24" + "1234F")).toBe(false);
    });

    it("returns false for a non-string", () => {
        expect(isPan(undefined)).toBe(false);
        expect(isPan(null)).toBe(false);
        expect(isPan(1234512345)).toBe(false);
    });
});
