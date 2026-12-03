import { describe, expect, it } from "vitest";
import { isPan, maskPan, parsePan } from "../index.js";
import type { PanHolderType, PanHolderTypeCode } from "../index.js";

const holders: readonly {
    code: PanHolderTypeCode;
    holderType: PanHolderType;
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

describe("parsePan", () => {
    it.each(holders)(
        "reads holder $code as $holderType",
        ({ code, holderType }) => {
            const pan = `ABC${code}D1234F`;
            expect(parsePan(pan.toLowerCase())).toEqual({
                pan: pan,
                holderType,
                holderTypeCode: code,
            });
            expect(isPan(` ${pan} `)).toBe(true);
        },
    );

    it("returns undefined when the shape or holder code is wrong", () => {
        expect(parsePan("ABCDD1234F")).toBeUndefined();
        expect(parsePan("ABCPD1234")).toBeUndefined();
        expect(parsePan("ABCPD12345")).toBeUndefined();
        expect(parsePan("ABCPD123F")).toBeUndefined();
        expect(parsePan("1BCPD1234F")).toBeUndefined();
        expect(parsePan("")).toBeUndefined();
        expect(isPan("ABCDD1234F")).toBe(false);
    });

    it("returns undefined for a non-string and does not throw", () => {
        for (const value of [null, undefined, 1, true, {}, [], 1n]) {
            expect(parsePan(value)).toBeUndefined();
            expect(isPan(value)).toBe(false);
        }
    });

    it("agrees with isPan", () => {
        for (const value of ["ABCPD1234F", "abcpd1234f", "ABCDD1234F", ""]) {
            expect(isPan(value)).toBe(parsePan(value) !== undefined);
        }
    });
});

describe("maskPan", () => {
    it("keeps the last four characters", () => {
        expect(maskPan("ABCPD1234F")).toBe("XXXXXX234F");
        expect(maskPan(" abchd1234f ")).toBe("XXXXXX234F");
    });

    it("returns undefined for an invalid PAN", () => {
        expect(maskPan("ABCDD1234F")).toBeUndefined();
        expect(maskPan(null)).toBeUndefined();
    });
});
