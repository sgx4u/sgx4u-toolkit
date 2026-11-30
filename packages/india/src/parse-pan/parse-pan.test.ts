import { describe, expect, it } from "vitest";
import { isPAN, maskPAN, parsePAN } from "../index.js";
import type { PANHolderType, PANHolderTypeCode } from "../index.js";

const holders: readonly {
    code: PANHolderTypeCode;
    holderType: PANHolderType;
}[] = [
    { code: "A", holderType: "association of persons" },
    { code: "B", holderType: "body of individuals" },
    { code: "C", holderType: "company" },
    { code: "F", holderType: "firm" },
    { code: "G", holderType: "government" },
    { code: "H", holderType: "Hindu undivided family" },
    { code: "J", holderType: "artificial juridical person" },
    { code: "L", holderType: "local authority" },
    { code: "P", holderType: "individual" },
    { code: "T", holderType: "trust" },
];

describe("parsePAN", () => {
    it.each(holders)(
        "reads holder $code as $holderType",
        ({ code, holderType }) => {
            const pan = `ABC${code}D1234F`;
            expect(parsePAN(pan.toLowerCase())).toEqual({
                PAN: pan,
                holderType,
                holderTypeCode: code,
            });
            expect(isPAN(` ${pan} `)).toBe(true);
        },
    );

    it("returns undefined when the shape or holder code is wrong", () => {
        expect(parsePAN("ABCDD1234F")).toBeUndefined();
        expect(parsePAN("ABCPD1234")).toBeUndefined();
        expect(parsePAN("ABCPD12345")).toBeUndefined();
        expect(parsePAN("ABCPD123F")).toBeUndefined();
        expect(parsePAN("1BCPD1234F")).toBeUndefined();
        expect(parsePAN("")).toBeUndefined();
        expect(isPAN("ABCDD1234F")).toBe(false);
    });

    it("returns undefined for a non-string and does not throw", () => {
        for (const value of [null, undefined, 1, true, {}, [], 1n]) {
            expect(parsePAN(value)).toBeUndefined();
            expect(isPAN(value)).toBe(false);
        }
    });

    it("agrees with isPAN", () => {
        for (const value of ["ABCPD1234F", "abcpd1234f", "ABCDD1234F", ""]) {
            expect(isPAN(value)).toBe(parsePAN(value) !== undefined);
        }
    });
});

describe("maskPAN", () => {
    it("keeps the last four characters", () => {
        expect(maskPAN("ABCPD1234F")).toBe("XXXXXX234F");
        expect(maskPAN(" abchd1234f ")).toBe("XXXXXX234F");
    });

    it("returns undefined for an invalid PAN", () => {
        expect(maskPAN("ABCDD1234F")).toBeUndefined();
        expect(maskPAN(null)).toBeUndefined();
    });
});
