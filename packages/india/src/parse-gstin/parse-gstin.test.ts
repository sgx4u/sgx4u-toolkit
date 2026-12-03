import { describe, expect, it } from "vitest";
import { isGstin, parseGstin } from "../index.js";

const base36Alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function gstinWithCheck(body: string): string {
    let sum = 0;
    for (let index = 0; index < body.length; index += 1) {
        const value = base36Alphabet.indexOf(body.charAt(index));
        const product = value * (index % 2 === 0 ? 1 : 2);
        sum += Math.floor(product / 36) + (product % 36);
    }
    return body + base36Alphabet.charAt((36 - (sum % 36)) % 36);
}

const stateNames: readonly (readonly [string, string])[] = [
    ["01", "Jammu and Kashmir"],
    ["02", "Himachal Pradesh"],
    ["03", "Punjab"],
    ["04", "Chandigarh"],
    ["05", "Uttarakhand"],
    ["06", "Haryana"],
    ["07", "Delhi"],
    ["08", "Rajasthan"],
    ["09", "Uttar Pradesh"],
    ["10", "Bihar"],
    ["11", "Sikkim"],
    ["12", "Arunachal Pradesh"],
    ["13", "Nagaland"],
    ["14", "Manipur"],
    ["15", "Mizoram"],
    ["16", "Tripura"],
    ["17", "Meghalaya"],
    ["18", "Assam"],
    ["19", "West Bengal"],
    ["20", "Jharkhand"],
    ["21", "Odisha"],
    ["22", "Chhattisgarh"],
    ["23", "Madhya Pradesh"],
    ["24", "Gujarat"],
    ["25", "Dadra and Nagar Haveli and Daman and Diu"],
    ["26", "Dadra and Nagar Haveli and Daman and Diu"],
    ["27", "Maharashtra"],
    ["29", "Karnataka"],
    ["30", "Goa"],
    ["31", "Lakshadweep"],
    ["32", "Kerala"],
    ["33", "Tamil Nadu"],
    ["34", "Puducherry"],
    ["35", "Andaman and Nicobar"],
    ["36", "Telangana"],
    ["37", "Andhra Pradesh"],
    ["38", "Ladakh"],
    ["97", "Other Territory"],
];

describe("parseGstin", () => {
    it("reads a regular GSTIN", () => {
        expect(parseGstin(" 27abcpd1234f1zc ")).toEqual({
            gstin: "27ABCPD1234F1ZC",
            stateCode: "27",
            stateName: "Maharashtra",
            pan: "ABCPD1234F",
            entityNumber: "1",
            checkCharacter: "C",
        });
        expect(isGstin("27ABCPD1234F1ZC")).toBe(true);
    });

    it("maps legacy code 25 and canonical code 26 to the merged union territory", () => {
        expect(parseGstin("25ABCCD1234A1ZH")?.stateName).toBe(
            "Dadra and Nagar Haveli and Daman and Diu",
        );
        expect(parseGstin("26ABCHD1234B1Z3")?.stateName).toBe(
            "Dadra and Nagar Haveli and Daman and Diu",
        );
        expect(parseGstin("97ABCFA1234C1ZZ")).toMatchObject({
            stateCode: "97",
            stateName: "Other Territory",
        });
        expect(parseGstin("38ABCGD1234D1ZW")?.stateName).toBe("Ladakh");
        expect(parseGstin("01ABCTD1234E1ZK")?.stateName).toBe(
            "Jammu and Kashmir",
        );
    });

    it("rejects other-country codes, code 28, a bad PAN, and a bad check character", () => {
        expect(parseGstin("96ABCPD1234F1ZC")).toBeUndefined();
        expect(parseGstin("99ABCPD1234F1ZC")).toBeUndefined();
        expect(parseGstin("28ABCPD1234F1ZC")).toBeUndefined();
        expect(parseGstin("00ABCPD1234F1ZC")).toBeUndefined();
        expect(parseGstin("27ABCDD1234F1ZC")).toBeUndefined();
        expect(parseGstin("27ABCPD1234F1ZD")).toBeUndefined();
        expect(parseGstin("27ABCPD1234F0ZC")).toBeUndefined();
        expect(parseGstin("27ABCPD1234F1AC")).toBeUndefined();
        expect(isGstin("27ABCPD1234F1ZD")).toBe(false);
        expect(parseGstin("")).toBeUndefined();
    });

    it.each(stateNames)("names state %s as %s", (stateCode, stateName) => {
        const gstin = gstinWithCheck(`${stateCode}ABCPD1234F1Z`);
        expect(parseGstin(gstin)).toMatchObject({
            gstin: gstin,
            stateCode,
            stateName,
        });
        expect(isGstin(gstin)).toBe(true);
    });

    it("rejects checksum-valid codes 28, 96, and 99", () => {
        expect(parseGstin(gstinWithCheck("28ABCPD1234F1Z"))).toBeUndefined();
        expect(parseGstin(gstinWithCheck("96ABCPD1234F1Z"))).toBeUndefined();
        expect(parseGstin(gstinWithCheck("99ABCPD1234F1Z"))).toBeUndefined();
    });

    it("returns undefined for a non-string and agrees with isGstin", () => {
        for (const value of [null, undefined, 1, {}, [], "27ABCPD1234F1ZC"]) {
            expect(isGstin(value)).toBe(parseGstin(value) !== undefined);
        }
    });
});
