import { describe, expect, it } from "vitest";
import {
    AePhoneNumberDetector,
    AuPhoneNumberDetector,
    DePhoneNumberDetector,
    E164PhoneNumberDetector,
    FrPhoneNumberDetector,
    GbPhoneNumberDetector,
    InPhoneNumberDetector,
    NanpPhoneNumberDetector,
    redact,
    SgPhoneNumberDetector,
} from "../index.js";
import type { RedactionDetectorType } from "../index.js";

function findValues(detector: RedactionDetectorType, text: string): string[] {
    return [...detector.find(text)].map(({ start, end }) =>
        text.slice(start, end),
    );
}

// Drama or test ranges where the regulator publishes one: Ofcom 020 7946
// 0xxx and 07700 900xxx, NANP 555-0100 to 555-0199, Bundesnetzagentur
// 030 23125xxx and 0152 28817386, ARCEP 01 99 00 and 06 39 98, ACMA
// 0491 570 156 and (02) 5550 xxxx. India, Singapore, and the UAE publish
// none, so their numbers are made up.
const foundCases = [
    {
        detector: E164PhoneNumberDetector,
        value: "+442079460958",
        scenario: "E.164 compact",
    },
    {
        detector: InPhoneNumberDetector,
        value: "+91 98765 43210",
        scenario: "IN with +91 and a space",
    },
    {
        detector: InPhoneNumberDetector,
        value: "098765-43210",
        scenario: "IN with a trunk 0 and a hyphen",
    },
    {
        detector: InPhoneNumberDetector,
        value: "9876543210",
        scenario: "IN ten digits",
    },
    {
        detector: NanpPhoneNumberDetector,
        value: "(202) 555-0143",
        scenario: "NANP with parentheses",
    },
    {
        detector: NanpPhoneNumberDetector,
        value: "+1 202-555-0143",
        scenario: "NANP with +1",
    },
    {
        detector: NanpPhoneNumberDetector,
        value: "202.555.0143",
        scenario: "NANP with dots",
    },
    {
        detector: GbPhoneNumberDetector,
        value: "020 7946 0958",
        scenario: "GB London",
    },
    {
        detector: GbPhoneNumberDetector,
        value: "+44 7700 900123",
        scenario: "GB mobile with +44",
    },
    {
        detector: GbPhoneNumberDetector,
        value: "+44 (0)20 7946 0958",
        scenario: "GB with (0)",
    },
    {
        detector: GbPhoneNumberDetector,
        value: "(020) 7946 0958",
        scenario: "GB with the area code in parentheses",
    },
    {
        detector: DePhoneNumberDetector,
        value: "030 23125000",
        scenario: "DE Berlin",
    },
    {
        detector: DePhoneNumberDetector,
        value: "+49 152 28817386",
        scenario: "DE mobile with +49",
    },
    {
        detector: DePhoneNumberDetector,
        value: "030/23125999",
        scenario: "DE with a slash",
    },
    {
        detector: FrPhoneNumberDetector,
        value: "01 99 00 12 34",
        scenario: "FR in pairs",
    },
    {
        detector: FrPhoneNumberDetector,
        value: "+33 6 39 98 12 34",
        scenario: "FR mobile with +33",
    },
    {
        detector: FrPhoneNumberDetector,
        value: "06.39.98.12.34",
        scenario: "FR with dots",
    },
    {
        detector: AuPhoneNumberDetector,
        value: "0491 570 156",
        scenario: "AU mobile",
    },
    {
        detector: AuPhoneNumberDetector,
        value: "(02) 5550 1234",
        scenario: "AU landline with parentheses",
    },
    {
        detector: AuPhoneNumberDetector,
        value: "+61 491 570 156",
        scenario: "AU with +61",
    },
    {
        detector: SgPhoneNumberDetector,
        value: "+65 6123 4567",
        scenario: "SG with +65",
    },
    {
        detector: SgPhoneNumberDetector,
        value: "9123 4567",
        scenario: "SG written 4-4",
    },
    {
        detector: AePhoneNumberDetector,
        value: "050 123 4567",
        scenario: "AE mobile",
    },
    {
        detector: AePhoneNumberDetector,
        value: "+971 4 123 4567",
        scenario: "AE Dubai landline with +971",
    },
];

const ignoredCases = [
    {
        detector: E164PhoneNumberDetector,
        value: "442079460958",
        scenario: "E.164 without +",
    },
    {
        detector: E164PhoneNumberDetector,
        value: "+0442079460958",
        scenario: "E.164 starting with 0",
    },
    {
        detector: InPhoneNumberDetector,
        value: "5876543210",
        scenario: "IN starting with 5",
    },
    {
        detector: InPhoneNumberDetector,
        value: "98765432101",
        scenario: "IN with an extra digit",
    },
    {
        detector: NanpPhoneNumberDetector,
        value: "2025550143",
        scenario: "NANP without separators",
    },
    {
        detector: NanpPhoneNumberDetector,
        value: "(202) 411-0143",
        scenario: "NANP with an N11 exchange",
    },
    {
        detector: NanpPhoneNumberDetector,
        value: "(911) 555-0143",
        scenario: "NANP with an N11 area code",
    },
    {
        detector: NanpPhoneNumberDetector,
        value: "(102) 555-0143",
        scenario: "NANP area code starting with 1",
    },
    {
        detector: GbPhoneNumberDetector,
        value: "040 7946 0958",
        scenario: "GB starting 04",
    },
    {
        detector: GbPhoneNumberDetector,
        value: "020 7946 09",
        scenario: "GB too short",
    },
    {
        detector: DePhoneNumberDetector,
        value: "0152 288173",
        scenario: "DE mobile too short",
    },
    {
        detector: DePhoneNumberDetector,
        value: "030 123",
        scenario: "DE too short",
    },
    {
        detector: FrPhoneNumberDetector,
        value: "00 99 00 12 34",
        scenario: "FR starting 00",
    },
    {
        detector: AuPhoneNumberDetector,
        value: "0591 570 156",
        scenario: "AU starting 05",
    },
    {
        detector: SgPhoneNumberDetector,
        value: "91234567",
        scenario: "SG without + or a space",
    },
    {
        detector: SgPhoneNumberDetector,
        value: "5123 4567",
        scenario: "SG starting 5",
    },
    {
        detector: AePhoneNumberDetector,
        value: "051 123 4567",
        scenario: "AE mobile with an unused operator code",
    },
];

describe("phone number detectors", () => {
    it.each(foundCases)("finds $scenario", ({ detector, value }) => {
        expect(findValues(detector, `Call ${value}.`)).toEqual([value]);
    });

    it.each(ignoredCases)("ignores $scenario", ({ detector, value }) => {
        expect(findValues(detector, `Call ${value}.`)).toEqual([]);
    });

    it.each([
        { detector: GbPhoneNumberDetector, value: "(020 7946 0958" },
        { detector: DePhoneNumberDetector, value: "(030 23125000" },
    ])(
        "ignores a number with an unclosed parenthesis for $detector.entityType",
        ({ detector, value }) => {
            expect(
                redact({ text: `call ${value} now`, detectors: [detector] })
                    .findings,
            ).toEqual([]);
        },
    );

    it("does not match digits inside a longer number", () => {
        expect(findValues(GbPhoneNumberDetector, "1 020 7946 0958")).toEqual(
            [],
        );
        expect(findValues(InPhoneNumberDetector, "98765432101234")).toEqual([]);
    });

    it("gives every region the PHONE_NUMBER entity type", () => {
        const entityTypes = new Set(
            foundCases.map(({ detector }) => detector.entityType),
        );
        expect([...entityTypes]).toEqual(["PHONE_NUMBER"]);
    });

    it("redacts every region through the phone name", () => {
        const text = foundCases.map(({ value }) => value).join(" ; ");
        const result = redact({ text, detectors: ["phone"] });
        expect(result.findings).toHaveLength(foundCases.length);
        expect(result.text).not.toMatch(/\d{3}/);
    });
});
