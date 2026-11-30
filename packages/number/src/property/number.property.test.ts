import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
    formatBinary,
    formatHexadecimal,
    formatOctal,
    fromFraction,
    parseBinary,
    parseHexadecimal,
    parseOctal,
    toDegrees,
    toFraction,
    toRadians,
} from "../index.js";

/** Shared seed so these properties stay deterministic in CI. */
const propertySeed = 20_261_130;

const safeInteger = fc.integer({
    min: Number.MIN_SAFE_INTEGER,
    max: Number.MAX_SAFE_INTEGER,
});

describe("property tests", () => {
    it("round-trips degrees through radians", () => {
        fc.assert(
            fc.property(
                fc.double({
                    min: -360,
                    max: 360,
                    noNaN: true,
                    noDefaultInfinity: true,
                }),
                (degrees) => {
                    const radians = toRadians(degrees);
                    expect(radians).toBeDefined();
                    expect(toDegrees(radians!)).toBeCloseTo(degrees, 10);
                },
            ),
            { numRuns: 40, seed: propertySeed },
        );
    });

    it("round-trips binary, octal, and hexadecimal integers", () => {
        fc.assert(
            fc.property(safeInteger, (value) => {
                expect(parseBinary(formatBinary({ value })!)).toBe(value);
                expect(parseOctal(formatOctal({ value })!)).toBe(value);
                expect(parseHexadecimal(formatHexadecimal({ value })!)).toBe(
                    value,
                );
            }),
            { numRuns: 40, seed: propertySeed },
        );
    });

    it("recovers a fraction close to the original finite number", () => {
        fc.assert(
            fc.property(
                fc.double({
                    min: -20,
                    max: 20,
                    noNaN: true,
                    noDefaultInfinity: true,
                }),
                (value) => {
                    const fraction = toFraction({
                        value,
                        maximumDenominator: 1000,
                    });
                    expect(fraction).toBeDefined();
                    expect(fromFraction(fraction!)).toBeCloseTo(value, 5);
                },
            ),
            { numRuns: 40, seed: propertySeed },
        );
    });
});
