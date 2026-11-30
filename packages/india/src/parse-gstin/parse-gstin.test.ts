import { describe, expect, it } from "vitest";
import { isGSTIN, parseGSTIN } from "../index.js";

describe("parseGSTIN", () => {
    it("reads a regular GSTIN", () => {
        expect(parseGSTIN(" 27abcpd1234f1zc ")).toEqual({
            GSTIN: "27ABCPD1234F1ZC",
            stateCode: "27",
            stateName: "Maharashtra",
            PAN: "ABCPD1234F",
            entityNumber: "1",
            checkCharacter: "C",
        });
        expect(isGSTIN("27ABCPD1234F1ZC")).toBe(true);
    });

    it("maps legacy code 25 and canonical code 26 to the merged union territory", () => {
        expect(parseGSTIN("25ABCCD1234A1ZH")?.stateName).toBe(
            "Dadra and Nagar Haveli and Daman and Diu",
        );
        expect(parseGSTIN("26ABCHD1234B1Z3")?.stateName).toBe(
            "Dadra and Nagar Haveli and Daman and Diu",
        );
        expect(parseGSTIN("97ABCFA1234C1ZZ")).toMatchObject({
            stateCode: "97",
            stateName: "Other Territory",
        });
        expect(parseGSTIN("38ABCGD1234D1ZW")?.stateName).toBe("Ladakh");
        expect(parseGSTIN("01ABCTD1234E1ZK")?.stateName).toBe(
            "Jammu and Kashmir",
        );
    });

    it("rejects other-country codes, code 28, a bad PAN, and a bad check character", () => {
        expect(parseGSTIN("96ABCPD1234F1ZC")).toBeUndefined();
        expect(parseGSTIN("99ABCPD1234F1ZC")).toBeUndefined();
        expect(parseGSTIN("28ABCPD1234F1ZC")).toBeUndefined();
        expect(parseGSTIN("00ABCPD1234F1ZC")).toBeUndefined();
        expect(parseGSTIN("27ABCDD1234F1ZC")).toBeUndefined();
        expect(parseGSTIN("27ABCPD1234F1ZD")).toBeUndefined();
        expect(parseGSTIN("27ABCPD1234F0ZC")).toBeUndefined();
        expect(parseGSTIN("27ABCPD1234F1AC")).toBeUndefined();
        expect(isGSTIN("27ABCPD1234F1ZD")).toBe(false);
        expect(parseGSTIN("")).toBeUndefined();
    });

    it("returns undefined for a non-string and agrees with isGSTIN", () => {
        for (const value of [null, undefined, 1, {}, [], "27ABCPD1234F1ZC"]) {
            expect(isGSTIN(value)).toBe(parseGSTIN(value) !== undefined);
        }
    });
});
