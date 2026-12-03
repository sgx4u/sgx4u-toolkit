import { describe, expect, it } from "vitest";
import { isPAN, parsePAN } from "../index.js";

describe("isPAN", () => {
    it("accepts a PAN in either letter case and with surrounding space", () => {
        expect(isPAN("ABCPD1234F")).toBe(true);
        expect(isPAN(" abcpd1234f\n")).toBe(true);
    });

    it("rejects an unknown holder letter and a wrong shape", () => {
        expect(isPAN("ABCDD1234F")).toBe(false);
        expect(isPAN("ABCPD1234")).toBe(false);
        expect(isPAN("ABCPD12345")).toBe(false);
        expect(isPAN("ABCPD1234FF")).toBe(false);
    });

    it("rejects a non-ASCII letter that would uppercase to an ASCII one", () => {
        // "\u017f" is the long s. Uppercased it is "S".
        expect(isPAN("AB\u017fPD1234F")).toBe(false);
        expect(parsePAN("AB\u017fPD1234F")).toBeUndefined();
        expect(isPAN("\uff21\uff22\uff23\uff30\uff24" + "1234F")).toBe(false);
    });

    it("returns false for a non-string", () => {
        expect(isPAN(undefined)).toBe(false);
        expect(isPAN(null)).toBe(false);
        expect(isPAN(1234512345)).toBe(false);
    });
});
