import fc from "fast-check";
import { describe, it } from "vitest";
import {
    getPINCodeRegion,
    isAadhaar,
    isGSTIN,
    isIFSC,
    isIndianMobileNumber,
    isPAN,
    isPINCode,
    isUPIID,
    maskAadhaar,
    maskPAN,
    normalizeIndianMobileNumber,
    parseGSTIN,
    parseIFSC,
    parsePAN,
} from "./index.js";
import {
    GSTINSchema,
    IFSCSchema,
    PANSchema,
    PINCodeSchema,
    UPIIDSchema,
    aadhaarSchema,
    indianMobileNumberSchema,
} from "./schema/index.js";
import type { StandardSchemaV1 } from "./schema/index.js";

const propertyParameters = { numRuns: 40, seed: 20261130 };

const verhoeffMultiplication = [
    "0123456789",
    "1234067895",
    "2340178956",
    "3401289567",
    "4012395678",
    "5987604321",
    "6598710432",
    "7659821043",
    "8765932104",
    "9876543210",
].join("");

const verhoeffPermutation = [
    "0123456789",
    "1576283094",
    "5803796142",
    "8916043527",
    "9453126870",
    "4286573901",
    "2793806415",
    "7046913258",
].join("");

const verhoeffInverse = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

const base36Alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Letters outside ASCII whose uppercase form is an ASCII letter: the long s
// and the dotless i.
const uppercasesFrom: Readonly<Record<string, string | undefined>> = {
    S: "\u017f",
    I: "\u0131",
};

const acceptedStateCodes = [
    "01",
    "02",
    "03",
    "04",
    "05",
    "06",
    "07",
    "08",
    "09",
    "10",
    "11",
    "12",
    "13",
    "14",
    "15",
    "16",
    "17",
    "18",
    "19",
    "20",
    "21",
    "22",
    "23",
    "24",
    "25",
    "26",
    "27",
    "29",
    "30",
    "31",
    "32",
    "33",
    "34",
    "35",
    "36",
    "37",
    "38",
    "97",
];

const unknownValue = fc.oneof(
    fc.string({ maxLength: 24 }),
    fc.integer(),
    fc.double(),
    fc.boolean(),
    fc.constant(null),
    fc.constant(undefined),
    fc.constant({}),
    fc.array(fc.string({ maxLength: 4 }), { maxLength: 2 }),
    fc.bigInt(),
    fc.constant(Symbol.for("india-property")),
);

const aadhaarBody = fc
    .tuple(
        fc.integer({ min: 2, max: 9 }),
        fc.array(fc.integer({ min: 0, max: 9 }), {
            minLength: 10,
            maxLength: 10,
        }),
    )
    .map(([firstDigit, rest]) => `${firstDigit}${rest.join("")}`);

const gstinBody = fc
    .tuple(
        fc.constantFrom(...acceptedStateCodes),
        fc.string({
            unit: fc.constantFrom(...[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"]),
            minLength: 3,
            maxLength: 3,
        }),
        fc.constantFrom(..."ABCFGHJLPT"),
        fc.constantFrom(...[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"]),
        fc.string({
            unit: fc.constantFrom(..."0123456789"),
            minLength: 4,
            maxLength: 4,
        }),
        fc.constantFrom(...[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"]),
        fc.constantFrom(..."123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"),
    )
    .map(
        ([stateCode, prefix, holderCode, fifth, digits, last, entityNumber]) =>
            `${stateCode}${prefix}${holderCode}${fifth}${digits}${last}${entityNumber}Z`,
    );

describe("invariants", () => {
    it("accepts an Aadhaar built from its Verhoeff digit and rejects a changed digit or an adjacent swap", () => {
        fc.assert(
            fc.property(aadhaarBody, (body) => {
                const aadhaar = body + verhoeffCheckDigit(body);
                if (!isAadhaar(aadhaar)) return false;
                const spaced = `${aadhaar.slice(0, 4)} ${aadhaar.slice(4, 8)} ${aadhaar.slice(8)}`;
                const hyphenated = `${aadhaar.slice(0, 4)}-${aadhaar.slice(4, 8)}-${aadhaar.slice(8)}`;
                if (!isAadhaar(spaced) || !isAadhaar(hyphenated)) return false;

                for (let index = 0; index < aadhaar.length; index += 1) {
                    for (let digit = 0; digit <= 9; digit += 1) {
                        const character = String(digit);
                        if (character === aadhaar.charAt(index)) continue;
                        const changed =
                            aadhaar.slice(0, index) +
                            character +
                            aadhaar.slice(index + 1);
                        if (isAadhaar(changed)) return false;
                    }
                }

                for (let index = 0; index < aadhaar.length - 1; index += 1) {
                    if (aadhaar.charAt(index) === aadhaar.charAt(index + 1)) {
                        continue;
                    }
                    const swapped =
                        aadhaar.slice(0, index) +
                        aadhaar.charAt(index + 1) +
                        aadhaar.charAt(index) +
                        aadhaar.slice(index + 2);
                    if (isAadhaar(swapped)) return false;
                }

                return true;
            }),
            propertyParameters,
        );
    });

    it("accepts a GSTIN built from its check character and rejects a single-character change", () => {
        fc.assert(
            fc.property(gstinBody, (body) => {
                const gstin = body + gstinCheckCharacter(body);
                if (!isGSTIN(gstin) || parseGSTIN(gstin)?.GSTIN !== gstin) {
                    return false;
                }

                for (let index = 0; index < gstin.length; index += 1) {
                    for (const character of base36Alphabet) {
                        if (character === gstin.charAt(index)) continue;
                        const changed =
                            gstin.slice(0, index) +
                            character +
                            gstin.slice(index + 1);
                        if (isGSTIN(changed)) return false;
                    }
                    const withSpace =
                        gstin.slice(0, index) + " " + gstin.slice(index + 1);
                    if (isGSTIN(withSpace)) return false;
                    // A letter that Unicode uppercases to `S` or `I` is not that
                    // letter.
                    const lookalike = uppercasesFrom[gstin.charAt(index)];
                    if (
                        lookalike !== undefined &&
                        isGSTIN(
                            gstin.slice(0, index) +
                                lookalike +
                                gstin.slice(index + 1),
                        )
                    ) {
                        return false;
                    }
                }

                return true;
            }),
            { ...propertyParameters, numRuns: 25 },
        );
    });

    it("makes is* agree with parse* and with PIN region lookup", () => {
        fc.assert(
            fc.property(unknownValue, (value) => {
                return (
                    isPAN(value) === (parsePAN(value) !== undefined) &&
                    isGSTIN(value) === (parseGSTIN(value) !== undefined) &&
                    isIFSC(value) === (parseIFSC(value) !== undefined) &&
                    isPINCode(value) === (getPINCodeRegion(value) !== undefined)
                );
            }),
            propertyParameters,
        );
    });

    it("normalizes a mobile number once, and the result is a mobile number", () => {
        fc.assert(
            fc.property(unknownValue, (value) => {
                const normalized = normalizeIndianMobileNumber(value);
                if (normalized === undefined) {
                    return isIndianMobileNumber(value) === false;
                }
                return (
                    normalizeIndianMobileNumber(normalized) === normalized &&
                    isIndianMobileNumber(normalized) &&
                    /^\+91[6-9]\d{9}$/.test(normalized)
                );
            }),
            propertyParameters,
        );
    });

    it("keeps only the documented visible characters in a mask", () => {
        fc.assert(
            fc.property(unknownValue, (value) => {
                const maskedAadhaar = maskAadhaar(value);
                const maskedPAN = maskPAN(value);
                const aadhaarMatches =
                    maskedAadhaar === undefined
                        ? !isAadhaar(value)
                        : typeof value === "string" &&
                          maskedAadhaar ===
                              `XXXX XXXX ${value
                                  .trim()
                                  .replaceAll(" ", "")
                                  .replaceAll("-", "")
                                  .slice(8)}`;
                const panMatches =
                    maskedPAN === undefined
                        ? !isPAN(value)
                        : typeof value === "string" &&
                          maskedPAN ===
                              `XXXXXX${value.trim().toUpperCase().slice(6)}`;
                return aadhaarMatches && panMatches;
            }),
            propertyParameters,
        );
    });

    it("makes each schema agree with the matching check", () => {
        fc.assert(
            fc.property(unknownValue, (value) => {
                return (
                    schemaAgrees(aadhaarSchema, isAadhaar(value), value) &&
                    schemaAgrees(PANSchema, isPAN(value), value) &&
                    schemaAgrees(GSTINSchema, isGSTIN(value), value) &&
                    schemaAgrees(IFSCSchema, isIFSC(value), value) &&
                    schemaAgrees(UPIIDSchema, isUPIID(value), value) &&
                    schemaAgrees(PINCodeSchema, isPINCode(value), value) &&
                    schemaAgrees(
                        indianMobileNumberSchema,
                        isIndianMobileNumber(value),
                        value,
                    )
                );
            }),
            propertyParameters,
        );
    });

    it("does not throw for an arbitrary input", () => {
        fc.assert(
            fc.property(unknownValue, (value) => {
                isAadhaar(value);
                maskAadhaar(value);
                isPAN(value);
                parsePAN(value);
                maskPAN(value);
                isGSTIN(value);
                parseGSTIN(value);
                isIFSC(value);
                parseIFSC(value);
                isUPIID(value);
                isPINCode(value);
                getPINCodeRegion(value);
                isIndianMobileNumber(value);
                normalizeIndianMobileNumber(value);
                aadhaarSchema["~standard"].validate(value);
                PANSchema["~standard"].validate(value);
                GSTINSchema["~standard"].validate(value);
                IFSCSchema["~standard"].validate(value);
                UPIIDSchema["~standard"].validate(value);
                PINCodeSchema["~standard"].validate(value);
                indianMobileNumberSchema["~standard"].validate(value);
                return true;
            }),
            propertyParameters,
        );
    });
});

function schemaAgrees(
    schema: StandardSchemaV1<unknown, string>,
    accepted: boolean,
    value: unknown,
): boolean {
    const result = schema["~standard"].validate(value);
    if (result instanceof Promise) return false;
    if (accepted)
        return result.issues === undefined && result.value !== undefined;
    return result.issues !== undefined && result.issues.length === 1;
}

function verhoeffCheckDigit(body: string): string {
    let checksum = 0;
    for (let index = 0; index < body.length; index += 1) {
        const digit = body.charCodeAt(body.length - 1 - index) - 48;
        const permuted =
            verhoeffPermutation.charCodeAt(((index + 1) % 8) * 10 + digit) - 48;
        checksum =
            verhoeffMultiplication.charCodeAt(checksum * 10 + permuted) - 48;
    }
    return String(verhoeffInverse[checksum]);
}

function gstinCheckCharacter(body: string): string {
    let sum = 0;
    for (let index = 0; index < body.length; index += 1) {
        const value = base36Alphabet.indexOf(body.charAt(index));
        const product = value * (index % 2 === 0 ? 1 : 2);
        sum += Math.floor(product / 36) + (product % 36);
    }
    return base36Alphabet.charAt((36 - (sum % 36)) % 36);
}
