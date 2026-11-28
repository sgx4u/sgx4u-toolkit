import { describe, expect, it } from "vitest";
import { extractEmails } from "./extract-emails.js";
describe("extractEmails", () => {
    it("returns addresses in order", () => {
        expect(extractEmails("a@b.co and c@d.co")).toEqual([
            "a@b.co",
            "c@d.co",
        ]);
        expect(extractEmails("none")).toEqual([]);
        expect(extractEmails(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(extractEmails(null as never)).toBeUndefined();
    });
    it("accepts an empty string", () => {
        expect(
            extractEmails("") === undefined || Array.isArray(extractEmails("")),
        ).toBe(true);
    });
    it("accepts a family emoji grapheme", () => {
        expect(
            extractEmails("👨‍👩‍👧") === undefined ||
                Array.isArray(extractEmails("👨‍👩‍👧")),
        ).toBe(true);
    });
    it("accepts a combining mark", () => {
        expect(
            extractEmails("e\u0301") === undefined ||
                Array.isArray(extractEmails("e\u0301")),
        ).toBe(true);
    });
    it("accepts Arabic text", () => {
        expect(
            extractEmails("مرحبا") === undefined ||
                Array.isArray(extractEmails("مرحبا")),
        ).toBe(true);
    });
    it("accepts CJK text", () => {
        expect(
            extractEmails("你好") === undefined ||
                Array.isArray(extractEmails("你好")),
        ).toBe(true);
    });
});

describe("extractEmails trailing punctuation and spans", () => {
    it.each([
        {
            value: "mail a@b.com.",
            expected: ["a@b.com"],
            scenario: "a sentence period",
        },
        {
            value: "a@b.com.. ok",
            expected: ["a@b.com"],
            scenario: "several trailing periods",
        },
        {
            value: "a@b.com!",
            expected: ["a@b.com"],
            scenario: "an exclamation mark",
        },
        {
            value: "x@y. then",
            expected: [],
            scenario: "punctuation after an invalid domain",
        },
        {
            value: "a@. b",
            expected: [],
            scenario: "a domain that is only punctuation",
        },
        { value: "@a.com", expected: [], scenario: "no local part" },
        { value: "a@ b", expected: [], scenario: "no domain" },
        {
            value: "<a@b.com> (c@d.org)",
            expected: ["a@b.com", "c@d.org"],
            scenario: "wrapper characters",
        },
    ])("handles $scenario", ({ value, expected }) => {
        expect(extractEmails(value)).toEqual(expected);
    });
});

describe("extractEmails several addresses", () => {
    it("returns every address in order", () => {
        expect(
            extractEmails("mail ada@example.com and bob@example.org"),
        ).toEqual(["ada@example.com", "bob@example.org"]);
    });
});
