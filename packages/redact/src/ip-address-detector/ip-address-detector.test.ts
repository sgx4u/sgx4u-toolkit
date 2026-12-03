import { describe, expect, it } from "vitest";
import { IpAddressDetector } from "../index.js";

function findValues(text: string): string[] {
    return [...IpAddressDetector.find(text)].map(({ start, end }) =>
        text.slice(start, end),
    );
}

describe("IpAddressDetector", () => {
    it.each([
        {
            text: "Host 192.0.2.1 is down.",
            expected: ["192.0.2.1"],
            scenario: "an IPv4 address in a sentence",
        },
        {
            text: "from 198.51.100.255.",
            expected: ["198.51.100.255"],
            scenario: "an IPv4 address before a sentence dot",
        },
        {
            text: "ip:203.0.113.7",
            expected: ["203.0.113.7"],
            scenario: "an IPv4 address after a colon",
        },
        {
            text: "Use 2001:db8::1 now",
            expected: ["2001:db8::1"],
            scenario: "a compressed IPv6 address",
        },
        {
            text: "[2001:db8:0:0:0:0:2:1]",
            expected: ["2001:db8:0:0:0:0:2:1"],
            scenario: "a full IPv6 address in brackets",
        },
    ])("finds $scenario", ({ text, expected }) => {
        expect(findValues(text)).toEqual(expected);
    });

    it("finds an IPv6 address with an IPv4 tail and the tail on its own", () => {
        expect(findValues("::ffff:192.0.2.1")).toEqual([
            "192.0.2.1",
            "::ffff:192.0.2.1",
        ]);
    });

    it.each([
        { text: "256.1.1.1", scenario: "an IPv4 octet over 255" },
        { text: "01.2.3.4", scenario: "an IPv4 octet with a leading zero" },
        { text: "1.2.3.4.5", scenario: "five dotted numbers" },
        { text: "v1.2.3.4", scenario: "a version string" },
        { text: "2001:db8:::1", scenario: "a triple colon" },
        { text: "std::vector", scenario: "C++ scope syntax" },
        { text: "12:30:45", scenario: "a clock time" },
    ])("ignores $scenario", ({ text }) => {
        expect(findValues(text)).toEqual([]);
    });
});
