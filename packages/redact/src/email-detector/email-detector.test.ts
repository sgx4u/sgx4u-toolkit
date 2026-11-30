import { describe, expect, it } from "vitest";
import { emailDetector, redact } from "../index.js";

function findValues(text: string): string[] {
    return [...emailDetector.find(text)].map(({ start, end }) =>
        text.slice(start, end),
    );
}

describe("emailDetector", () => {
    it.each([
        {
            text: "Mail jane@example.com today",
            expected: ["jane@example.com"],
            scenario: "a plain address",
        },
        {
            text: "jane.doe+tag@mail.example.co.uk",
            expected: ["jane.doe+tag@mail.example.co.uk"],
            scenario: "dots, a tag, and a long domain",
        },
        {
            text: "End of sentence jane@example.com.",
            expected: ["jane@example.com"],
            scenario: "a trailing sentence dot",
        },
        {
            text: "<jane@example.com>",
            expected: ["jane@example.com"],
            scenario: "angle brackets",
        },
        {
            text: "a@example.com,b@example.org",
            expected: ["a@example.com", "b@example.org"],
            scenario: "two addresses",
        },
    ])("finds $scenario", ({ text, expected }) => {
        expect(findValues(text)).toEqual(expected);
    });

    it.each([
        { text: "jane@localhost", scenario: "no top-level domain" },
        { text: "jane@@example.com", scenario: "a doubled @" },
        {
            text: "jane@-example.com",
            scenario: "a label that starts with a hyphen",
        },
        {
            text: `${"a".repeat(65)}@example.com`,
            scenario: "a local part over 64 characters",
        },
        { text: "jane..doe@example.com", scenario: "two dots in a row" },
        { text: "@example.com", scenario: "no local part" },
    ])("ignores $scenario", ({ text }) => {
        expect(findValues(text)).toEqual([]);
    });

    it("masks with maskEmail", () => {
        expect(
            redact({
                text: "jane@example.com",
                detectors: [emailDetector],
                style: "mask",
            }).text,
        ).toBe("j***@example.com");
    });

    it("has the EMAIL_ADDRESS entity type", () => {
        expect(emailDetector.entityType).toBe("EMAIL_ADDRESS");
    });
});
