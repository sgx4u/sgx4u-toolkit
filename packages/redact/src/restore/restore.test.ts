import { describe, expect, it } from "vitest";
import { redact, restore } from "../index.js";

describe("restore", () => {
    it("restores every placeholder the vault knows", () => {
        const original =
            "Mail jane@example.com, PAN ABCPD1234F, again jane@example.com";
        const { text, vault } = redact({ text: original });
        expect(restore({ text, vault })).toBe(original);
    });

    it("restores placeholders in a model reply and leaves unknown ones", () => {
        const { vault } = redact({ text: "jane@example.com" });
        expect(
            restore({
                text: "Wrote to <EMAIL_ADDRESS_1>, not <EMAIL_ADDRESS_9>.",
                vault,
            }),
        ).toBe("Wrote to jane@example.com, not <EMAIL_ADDRESS_9>.");
    });

    it("does not restore a value again when it looks like a placeholder", () => {
        const vault = {
            originalValuesByPlaceholder: { "<A_1>": "<A_2>", "<A_2>": "x" },
            lastIndexByEntityType: { A: 2 },
        };
        expect(restore({ text: "<A_1>", vault })).toBe("<A_2>");
    });

    it("prefers the longer of two placeholders that share a start", () => {
        const vault = {
            originalValuesByPlaceholder: { "[A]": "short", "[A]x": "long" },
            lastIndexByEntityType: {},
        };
        expect(restore({ text: "[A]x [A]", vault })).toBe("long short");
    });

    it("treats placeholder text as plain text, not a pattern", () => {
        const vault = {
            originalValuesByPlaceholder: { "a.*": "value" },
            lastIndexByEntityType: {},
        };
        expect(restore({ text: "abc a.*", vault })).toBe("abc value");
    });

    it("returns the text as it is for an empty vault", () => {
        const vault = {
            originalValuesByPlaceholder: {},
            lastIndexByEntityType: {},
        };
        expect(restore({ text: "<EMAIL_ADDRESS_1>", vault })).toBe(
            "<EMAIL_ADDRESS_1>",
        );
    });

    it("throws TypeError for a non-string text or a bad vault", () => {
        const vault = {
            originalValuesByPlaceholder: {},
            lastIndexByEntityType: {},
        };
        expect(() => restore({ text: null as never, vault })).toThrow(
            new TypeError(
                'restore: expected "text" to be a string, but received null.',
            ),
        );
        expect(() => restore({ text: "", vault: undefined as never })).toThrow(
            TypeError,
        );
        expect(() => restore(null as never)).toThrow(
            new TypeError(
                'restore: expected "argumentsObject" to be an object, but received null.',
            ),
        );
        expect(() => restore(1 as never)).toThrow(
            new TypeError(
                'restore: expected "argumentsObject" to be an object, but received 1.',
            ),
        );
        expect(() => restore([] as never)).toThrow(
            new TypeError(
                'restore: expected "argumentsObject" to be an object, but received an array of length 0.',
            ),
        );
    });
});
