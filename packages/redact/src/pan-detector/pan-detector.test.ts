import { describe, expect, it } from "vitest";
import { PANDetector, redact } from "../index.js";

function findValues(text: string): string[] {
    return [...PANDetector.find(text)].map(({ start, end }) =>
        text.slice(start, end),
    );
}

describe("PANDetector", () => {
    it("finds an uppercase PAN with a known holder type", () => {
        expect(findValues("PAN: ABCPD1234F.")).toEqual(["ABCPD1234F"]);
    });

    it.each([
        { text: "ABCDD1234F", scenario: "an unknown holder type" },
        { text: "abcpd1234f", scenario: "lowercase letters" },
        { text: "XABCPD1234F", scenario: "a longer token" },
        { text: "ABCPD12345", scenario: "a digit in the last place" },
    ])("ignores $scenario", ({ text }) => {
        expect(findValues(text)).toEqual([]);
    });

    it("masks all but the last four characters", () => {
        expect(
            redact({ text: "ABCPD1234F", detectors: ["PAN"], style: "mask" })
                .text,
        ).toBe("XXXXXX234F");
    });
});
