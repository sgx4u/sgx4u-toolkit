import { describe, expect, it } from "vitest";
import { emailDetector, PanDetector, redact } from "../index.js";
import type { RedactionDetectorType, RedactionVaultType } from "../index.js";

/** A custom detector that matches every occurrence of `word`. */
function createWordDetector(
    entityType: string,
    word: string,
): RedactionDetectorType {
    return {
        entityType,
        find: (text) => {
            const matches = [];
            for (
                let index = text.indexOf(word);
                index !== -1;
                index = text.indexOf(word, index + 1)
            ) {
                matches.push({ start: index, end: index + word.length });
            }
            return matches;
        },
    };
}

describe("redact", () => {
    it("replaces each value with a numbered placeholder and reports findings", () => {
        const result = redact({
            text: "Mail jane@example.com or john@example.com",
        });
        expect(result.text).toBe("Mail <EMAIL_ADDRESS_1> or <EMAIL_ADDRESS_2>");
        expect(result.findings).toEqual([
            {
                entityType: "EMAIL_ADDRESS",
                start: 5,
                end: 21,
                placeholder: "<EMAIL_ADDRESS_1>",
            },
            {
                entityType: "EMAIL_ADDRESS",
                start: 25,
                end: 41,
                placeholder: "<EMAIL_ADDRESS_2>",
            },
        ]);
        expect(result.vault).toEqual({
            originalValuesByPlaceholder: {
                "<EMAIL_ADDRESS_1>": "jane@example.com",
                "<EMAIL_ADDRESS_2>": "john@example.com",
            },
            lastIndexByEntityType: { EMAIL_ADDRESS: 2 },
        });
    });

    it("gives the same value the same placeholder", () => {
        expect(
            redact({ text: "jane@example.com, jane@example.com" }).text,
        ).toBe("<EMAIL_ADDRESS_1>, <EMAIL_ADDRESS_1>");
    });

    it("does not leave a standalone secret in the redacted text", () => {
        const secrets = [
            "jane@example.com",
            "4111 1111 1111 1111",
            "ABCPD1234F",
            "jane.doe@okaxis",
            "192.0.2.1",
            "2001:db8::1",
        ];
        for (const secret of secrets) {
            const result = redact({ text: ` ${secret} ` });
            expect(result.findings.length).toBeGreaterThan(0);
            expect(result.text.includes(secret)).toBe(false);
        }
    });

    it("numbers each entity type on its own", () => {
        expect(
            redact({ text: "jane@example.com ABCPD1234F john@example.com" })
                .text,
        ).toBe("<EMAIL_ADDRESS_1> <IN_PAN_1> <EMAIL_ADDRESS_2>");
    });

    it("skips an index whose placeholder is already in the text", () => {
        const result = redact({ text: "<EMAIL_ADDRESS_1> jane@example.com" });
        expect(result.text).toBe("<EMAIL_ADDRESS_1> <EMAIL_ADDRESS_2>");
        expect(result.vault.lastIndexByEntityType).toEqual({
            EMAIL_ADDRESS: 2,
        });
    });

    it("continues a passed vault and does not change it", () => {
        const first = redact({ text: "jane@example.com" });
        const snapshot = structuredClone(first.vault);
        const second = redact({
            text: "john@example.com and jane@example.com",
            vault: first.vault,
        });
        expect(second.text).toBe("<EMAIL_ADDRESS_2> and <EMAIL_ADDRESS_1>");
        expect(first.vault).toEqual(snapshot);
        expect(second.vault).not.toBe(first.vault);
    });

    it("reuses the first placeholder when a vault maps one value twice", () => {
        const first = redact({ text: "jane@example.com" });
        const vault = {
            originalValuesByPlaceholder: {
                ...first.vault.originalValuesByPlaceholder,
                "<EMAIL_ADDRESS_99>": "jane@example.com",
            },
            lastIndexByEntityType: {
                ...first.vault.lastIndexByEntityType,
                EMAIL_ADDRESS: 99,
            },
        };
        const second = redact({
            text: "Also jane@example.com",
            vault,
            detectors: ["email"],
        });
        expect(second.text).toBe("Also <EMAIL_ADDRESS_1>");
    });

    it("accepts a vault that went through JSON", () => {
        const first = redact({ text: "jane@example.com" });
        const stored = JSON.parse(
            JSON.stringify(first.vault),
        ) as RedactionVaultType;
        expect(redact({ text: "jane@example.com", vault: stored }).text).toBe(
            "<EMAIL_ADDRESS_1>",
        );
    });

    it("returns the text unchanged when nothing is found", () => {
        expect(redact({ text: "" })).toEqual({
            text: "",
            vault: {
                originalValuesByPlaceholder: {},
                lastIndexByEntityType: {},
            },
            findings: [],
        });
        expect(redact({ text: "Nothing here." }).text).toBe("Nothing here.");
    });

    it("uses only the named detectors", () => {
        expect(
            redact({ text: "jane@example.com ABCPD1234F", detectors: ["pan"] })
                .text,
        ).toBe("jane@example.com <IN_PAN_1>");
        expect(redact({ text: "jane@example.com", detectors: [] }).text).toBe(
            "jane@example.com",
        );
    });

    it("keeps the longest of overlapping matches", () => {
        const short = createWordDetector("SHORT", "abc");
        const long = createWordDetector("LONG", "abcdef");
        expect(
            redact({ text: "xabcdefx", detectors: [short, long] }).text,
        ).toBe("x<LONG_1>x");
    });

    it("gives a tie to the detector listed first", () => {
        const first = createWordDetector("FIRST", "abc");
        const second = createWordDetector("SECOND", "abc");
        expect(redact({ text: "abc", detectors: [second, first] }).text).toBe(
            "<SECOND_1>",
        );
        expect(redact({ text: "abc", detectors: [first, second] }).text).toBe(
            "<FIRST_1>",
        );
    });

    it("uses a detector listed twice once", () => {
        expect(
            redact({
                text: "jane@example.com",
                detectors: [emailDetector, "email"],
            }).findings,
        ).toHaveLength(1);
    });

    it("uses formatPlaceholder", () => {
        const result = redact({
            text: "jane@example.com",
            formatPlaceholder: (entityType, index) =>
                `[${entityType.toLowerCase()} ${String(index)}]`,
        });
        expect(result.text).toBe("[email_address 1]");
    });

    it("stores a placeholder named __proto__ as data", () => {
        const result = redact({
            text: "ABCPD1234F",
            detectors: [PanDetector],
            formatPlaceholder: () => "__proto__",
        });
        expect(
            Object.hasOwn(
                result.vault.originalValuesByPlaceholder,
                "__proto__",
            ),
        ).toBe(true);
        expect(
            Object.getPrototypeOf(result.vault.originalValuesByPlaceholder),
        ).toBe(Object.prototype);
    });

    it("masks without recording anything in the vault", () => {
        const result = redact({
            text: "jane@example.com, ABCPD1234F",
            style: "mask",
        });
        expect(result.text).toBe("j***@example.com, XXXXXX234F");
        expect(result.vault.originalValuesByPlaceholder).toEqual({});
        expect(result.findings[0]?.placeholder).toBe("j***@example.com");
    });

    it("masks a custom detector's value with the default hint", () => {
        const detector = createWordDetector("CODE", "secretcode12345");
        expect(
            redact({
                text: "secretcode12345",
                detectors: [detector],
                style: "mask",
            }).text,
        ).toBe("***********2345");
        const short = createWordDetector("CODE", "abc");
        expect(
            redact({ text: "abc", detectors: [short], style: "mask" }).text,
        ).toBe("***");
    });

    it("does not change the input text", () => {
        const text = "jane@example.com";
        redact({ text });
        expect(text).toBe("jane@example.com");
    });

    describe("errors", () => {
        it("throws TypeError for a non-string text", () => {
            expect(() => redact({ text: 42 as unknown as string })).toThrow(
                new TypeError(
                    'redact: expected "text" to be a string, but received 42.',
                ),
            );
        });

        it.each([
            {
                scenario: "no object",
                call: () => redact(null as never),
                message:
                    'redact: expected "argumentsObject" to be an object, but received null.',
            },
            {
                scenario: "an array as the arguments object",
                call: () => redact([] as never),
                message:
                    'redact: expected "argumentsObject" to be an object, but received an array of length 0.',
            },
            {
                scenario: "an array for detectors",
                call: () => redact({ text: "", detectors: {} as never }),
                message:
                    'redact: expected "detectors" to be an array, but received an object.',
            },
            {
                scenario: "a function as a detector",
                call: () =>
                    redact({
                        text: "",
                        detectors: [function parse() {}] as never,
                    }),
                message:
                    'redact: expected "detectors[0]" to be a detector name or { entityType, find }, but received a function named parse.',
            },
            {
                scenario: "a Date as the vault",
                call: () => redact({ text: "", vault: new Date(0) as never }),
                message:
                    'redact: expected "vault" to be { originalValuesByPlaceholder, lastIndexByEntityType }, but received a Date.',
            },
            {
                scenario: "an array as formatPlaceholder",
                call: () =>
                    redact({ text: "", formatPlaceholder: [1, 2, 3] as never }),
                message:
                    'redact: expected "formatPlaceholder" to be a function, but received an array of length 3.',
            },
        ])(
            "names the function, the parameter, and the value for $scenario",
            ({ call, message }) => {
                expect(call).toThrow(message);
            },
        );

        it("throws for bad detectors", () => {
            expect(() =>
                redact({ text: "", detectors: "email" as never }),
            ).toThrow(TypeError);
            expect(() =>
                redact({ text: "", detectors: ["names" as never] }),
            ).toThrow(
                new RangeError(
                    'redact: expected "detectors[0]" to be a known detector name, but received "names".',
                ),
            );
            expect(() =>
                redact({
                    text: "",
                    detectors: [{ entityType: "", find: () => [] }],
                }),
            ).toThrow(TypeError);
            expect(() =>
                redact({ text: "", detectors: [null as never] }),
            ).toThrow(TypeError);
            expect(() =>
                redact({
                    text: "",
                    detectors: [
                        { entityType: "X", find: () => [], maximumLength: -1 },
                    ],
                }),
            ).toThrow(TypeError);
            expect(() =>
                redact({ text: "", detectors: ["__proto__" as never] }),
            ).toThrow(RangeError);
        });

        it("throws RangeError for a custom detector range outside the text", () => {
            const detector = {
                entityType: "BAD",
                find: () => [{ start: 2, end: 2 }],
            };
            expect(() =>
                redact({ text: "abc", detectors: [detector] }),
            ).toThrow(RangeError);
            const past = {
                entityType: "BAD",
                find: () => [{ start: 0, end: 4 }],
            };
            expect(() => redact({ text: "abc", detectors: [past] })).toThrow(
                RangeError,
            );
        });

        it("throws for a bad style or formatPlaceholder", () => {
            expect(() => redact({ text: "", style: "hash" as never })).toThrow(
                RangeError,
            );
            expect(() =>
                redact({ text: "", formatPlaceholder: "x" as never }),
            ).toThrow(TypeError);
            expect(() =>
                redact({
                    text: "jane@example.com",
                    formatPlaceholder: () => "",
                }),
            ).toThrow(TypeError);
        });

        it("throws RangeError when formatPlaceholder repeats itself", () => {
            expect(() =>
                redact({
                    text: "jane@example.com john@example.com",
                    formatPlaceholder: () => "[REDACTED]",
                }),
            ).toThrow(RangeError);
        });

        it("throws TypeError for a custom mask that returns a non-string", () => {
            const detector = {
                ...createWordDetector("X", "abc"),
                mask: () => 1 as never,
            };
            expect(() =>
                redact({ text: "abc", detectors: [detector], style: "mask" }),
            ).toThrow(TypeError);
        });

        it("throws TypeError for a vault with the wrong shape", () => {
            expect(() => redact({ text: "", vault: {} as never })).toThrow(
                TypeError,
            );
            expect(() =>
                redact({
                    text: "",
                    vault: {
                        originalValuesByPlaceholder: { a: 1 },
                        lastIndexByEntityType: {},
                    } as never,
                }),
            ).toThrow(TypeError);
            expect(() =>
                redact({
                    text: "",
                    vault: {
                        originalValuesByPlaceholder: {},
                        lastIndexByEntityType: { A: -1 },
                    },
                }),
            ).toThrow(TypeError);
            expect(() =>
                redact({
                    text: "",
                    vault: {
                        originalValuesByPlaceholder: [],
                        lastIndexByEntityType: {},
                    } as never,
                }),
            ).toThrow(TypeError);
        });
    });
});
