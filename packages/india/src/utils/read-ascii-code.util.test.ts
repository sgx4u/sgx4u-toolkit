import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { readAsciiCode } from "./read-ascii-code.util.js";

const propertyParameters = { numRuns: 200, seed: 20_261_203 };
const fourLetters = /^[A-Z]{4}$/i;

// Letters that uppercase to ASCII, or that look like ASCII, next to the
// ASCII letters themselves.
const lookalike = fc.constantFrom(
    "\u017f", // long s, uppercases to S
    "\u0131", // dotless i, uppercases to I
    "\u0130", // dotted capital I
    "\u212a", // Kelvin sign
    "\u00df", // sharp s, uppercases to SS
    "\uff21", // fullwidth A
    "a",
    "B",
    "k",
    "s",
    "I",
);

describe("readAsciiCode", () => {
    it("trims and uppercases a value that matches", () => {
        expect(readAsciiCode(" abcd ", fourLetters)).toBe("ABCD");
        expect(readAsciiCode("AbCd", fourLetters)).toBe("ABCD");
    });

    it("returns undefined for a non-string and a value that does not match", () => {
        expect(readAsciiCode(1234, fourLetters)).toBeUndefined();
        expect(readAsciiCode(undefined, fourLetters)).toBeUndefined();
        expect(readAsciiCode("abc", fourLetters)).toBeUndefined();
        expect(readAsciiCode("abcde", fourLetters)).toBeUndefined();
    });

    it("rejects a letter that only matches after Unicode uppercasing", () => {
        expect("\u017fBIN".toUpperCase()).toBe("SBIN");
        expect(readAsciiCode("\u017fBIN", fourLetters)).toBeUndefined();
        expect(readAsciiCode("\u0131CIC", fourLetters)).toBeUndefined();
        expect(readAsciiCode("\u00dfABC", fourLetters)).toBeUndefined();
        expect(readAsciiCode("\u212aOTK", fourLetters)).toBeUndefined();
        expect(readAsciiCode("\uff21BCD", fourLetters)).toBeUndefined();
    });

    it("only ever returns uppercase ASCII", () => {
        fc.assert(
            fc.property(
                fc.array(lookalike, { minLength: 4, maxLength: 4 }),
                (letters) => {
                    const result = readAsciiCode(letters.join(""), fourLetters);
                    if (result === undefined) return;
                    expect(result).toMatch(/^[A-Z]{4}$/);
                },
            ),
            propertyParameters,
        );
    });

    it("accepts every ASCII spelling of the letters", () => {
        fc.assert(
            fc.property(
                fc.stringMatching(/^[A-Za-z]{4}$/),
                fc.constantFrom("", " ", "\t", "\n", "\u00a0", "\ufeff"),
                (letters, padding) => {
                    expect(
                        readAsciiCode(
                            `${padding}${letters}${padding}`,
                            fourLetters,
                        ),
                    ).toBe(letters.toUpperCase());
                },
            ),
            propertyParameters,
        );
    });
});
