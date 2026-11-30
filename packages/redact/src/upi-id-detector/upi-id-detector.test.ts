import { describe, expect, it } from "vitest";
import { redact, UPIIDDetector } from "../index.js";

function findValues(text: string): string[] {
    return [...UPIIDDetector.find(text)].map(({ start, end }) =>
        text.slice(start, end),
    );
}

describe("UPIIDDetector", () => {
    it.each([
        {
            text: "Pay jane.doe@okaxis.",
            expected: "jane.doe@okaxis",
            scenario: "an ID before a sentence dot",
        },
        {
            text: "98765-43210@ybl",
            expected: "98765-43210@ybl",
            scenario: "a number-based ID",
        },
    ])("finds $scenario", ({ text, expected }) => {
        expect(findValues(text)).toEqual([expected]);
    });

    it.each([
        { text: "jane@example.com", scenario: "an email address" },
        { text: "a@okaxis", scenario: "a one-character name" },
        { text: "jane@ok2axis", scenario: "a digit in the handle" },
    ])("ignores $scenario", ({ text }) => {
        expect(findValues(text)).toEqual([]);
    });

    it("loses to the email detector for an email address", () => {
        expect(
            redact({ text: "jane@example.com", detectors: ["UPIID", "email"] })
                .findings,
        ).toEqual([
            {
                entityType: "EMAIL_ADDRESS",
                start: 0,
                end: 16,
                placeholder: "<EMAIL_ADDRESS_1>",
            },
        ]);
    });
});
