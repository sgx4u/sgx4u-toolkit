import { describe, expect, it } from "vitest";
import { isPrime } from "../index.js";

describe("isPrime", () => {
    it("accepts primes", () => {
        expect(isPrime(2)).toBe(true);
        expect(isPrime(3)).toBe(true);
        expect(isPrime(17)).toBe(true);
    });

    it("rejects composites and non-integers", () => {
        expect(isPrime(1)).toBe(false);
        expect(isPrime(0)).toBe(false);
        expect(isPrime(4)).toBe(false);
        expect(isPrime(9)).toBe(false);
        expect(isPrime(25)).toBe(false);
        expect(isPrime(1.5)).toBe(false);
        expect(isPrime(-5)).toBe(false);
        expect(isPrime("2")).toBe(false);
    });
});

describe("isPrime boundaries", () => {
    it.each([
        {
            scenario: "the square of a prime above five",
            value: 49,
            expected: false,
        },
        {
            scenario: "a product of two primes above three",
            value: 35,
            expected: false,
        },
        { scenario: "a prime above five", value: 29, expected: true },
        {
            scenario: "a prime of the form 6k plus one",
            value: 7919,
            expected: true,
        },
        { scenario: "a multiple of three", value: 9, expected: false },
        { scenario: "four", value: 4, expected: false },
        { scenario: "zero", value: 0, expected: false },
        { scenario: "a negative prime magnitude", value: -7, expected: false },
        { scenario: "a fraction", value: 2.5, expected: false },
        {
            scenario: "a number above the safe integer range",
            value: 2 ** 53,
            expected: false,
        },
        { scenario: "a string", value: "7", expected: false },
        { scenario: "a bigint", value: 7n, expected: false },
        { scenario: "NaN", value: Number.NaN, expected: false },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(isPrime(value)).toBe(expected);
    });

    it("finds the largest safe-integer prime", () => {
        expect(isPrime(9007199254740881)).toBe(true);
    });
});

describe("isPrime boundaries", () => {
    it.each([
        {
            scenario: "the square of a prime above five",
            value: 49,
            expected: false,
        },
        {
            scenario: "a product of two primes above three",
            value: 35,
            expected: false,
        },
        { scenario: "a prime above five", value: 29, expected: true },
        { scenario: "a larger prime", value: 7919, expected: true },
        { scenario: "a multiple of three", value: 9, expected: false },
        { scenario: "four", value: 4, expected: false },
        { scenario: "zero", value: 0, expected: false },
        { scenario: "a negative prime magnitude", value: -7, expected: false },
        { scenario: "a fraction", value: 2.5, expected: false },
        {
            scenario: "a number above the safe integer range",
            value: 2 ** 53,
            expected: false,
        },
        { scenario: "a string", value: "7", expected: false },
        { scenario: "a bigint", value: 7n, expected: false },
        { scenario: "NaN", value: Number.NaN, expected: false },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(isPrime(value)).toBe(expected);
    });

    it("finds the largest safe-integer prime", () => {
        expect(isPrime(9007199254740881)).toBe(true);
    });
});
