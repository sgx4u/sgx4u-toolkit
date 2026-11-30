import { isAadhaar } from "@sgx4u/india";
import { describe, expect, it } from "vitest";
import { aadhaarDetector, redact } from "../index.js";

/** Appends the Verhoeff check digit that `isAadhaar` accepts. */
function withCheckDigit(firstElevenDigits: string): string {
    for (let digit = 0; digit <= 9; digit += 1) {
        const candidate = `${firstElevenDigits}${String(digit)}`;
        if (isAadhaar(candidate)) return candidate;
    }
    throw new Error("No check digit found.");
}

const validAadhaar = withCheckDigit("23412341234");
const grouped = `${validAadhaar.slice(0, 4)} ${validAadhaar.slice(4, 8)} ${validAadhaar.slice(8)}`;

function findValues(text: string): string[] {
    return [...aadhaarDetector.find(text)].map(({ start, end }) =>
        text.slice(start, end),
    );
}

describe("aadhaarDetector", () => {
    it.each([
        { value: validAadhaar, scenario: "twelve digits together" },
        { value: grouped, scenario: "4-4-4 with spaces" },
        { value: grouped.replaceAll(" ", "-"), scenario: "4-4-4 with hyphens" },
    ])("finds $scenario", ({ value }) => {
        expect(findValues(`Aadhaar ${value}.`)).toEqual([value]);
    });

    it("ignores a number with a wrong check digit", () => {
        const wrong = `${validAadhaar.slice(0, 11)}${String((Number(validAadhaar.at(-1)) + 1) % 10)}`;
        expect(findValues(wrong)).toEqual([]);
    });

    it("ignores mixed separators and a longer digit run", () => {
        expect(
            findValues(`${grouped.slice(0, 9)}-${grouped.slice(10)}`),
        ).toEqual([]);
        expect(findValues(`9${validAadhaar}`)).toEqual([]);
    });

    it("masks in the UIDAI form", () => {
        expect(
            redact({ text: grouped, detectors: ["aadhaar"], style: "mask" })
                .text,
        ).toBe(`XXXX XXXX ${validAadhaar.slice(8)}`);
    });
});
