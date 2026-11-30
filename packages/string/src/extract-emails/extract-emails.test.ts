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
    it.each([
        {
            input: "",
            expected: [],
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: [],
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: [],
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: [],
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: [],
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(extractEmails(input)).toEqual(expected);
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
