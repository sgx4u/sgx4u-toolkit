import { describe, expect, it } from "vitest";
import { createRedactor } from "../index.js";

describe("createRedactor", () => {
    it("binds detectors, style, and placeholder format", () => {
        const redactor = createRedactor({
            detectors: ["email"],
            formatPlaceholder: (entityType, index) =>
                `{${entityType}:${String(index)}}`,
        });
        const result = redactor.redact({ text: "jane@example.com ABCPD1234F" });
        expect(result.text).toBe("{EMAIL_ADDRESS:1} ABCPD1234F");
        expect(
            redactor.restore({ text: result.text, vault: result.vault }),
        ).toBe("jane@example.com ABCPD1234F");
    });

    it("lets a field on the call replace a default", () => {
        const redactor = createRedactor({
            detectors: ["email"],
            style: "mask",
        });
        expect(
            redactor.redact({ text: "ABCPD1234F", detectors: ["pan"] }).text,
        ).toBe("XXXXXX234F");
        expect(
            redactor.redact({ text: "jane@example.com", style: "placeholder" })
                .text,
        ).toBe("<EMAIL_ADDRESS_1>");
    });

    it("starts a new vault on each call unless one is passed", () => {
        const redactor = createRedactor();
        const first = redactor.redact({ text: "jane@example.com" });
        expect(redactor.redact({ text: "john@example.com" }).text).toBe(
            "<EMAIL_ADDRESS_1>",
        );
        expect(
            redactor.redact({ text: "john@example.com", vault: first.vault })
                .text,
        ).toBe("<EMAIL_ADDRESS_2>");
    });

    it("keeps its defaults when the caller's detector array changes", () => {
        const detectors: ("email" | "pan")[] = ["email"];
        const redactor = createRedactor({ detectors });
        detectors.push("pan");
        expect(redactor.redact({ text: "ABCPD1234F" }).text).toBe("ABCPD1234F");
    });

    it("checks the defaults once, when it is created", () => {
        expect(() => createRedactor({ style: "hash" as never })).toThrow(
            RangeError,
        );
        expect(() => createRedactor({ detectors: ["names" as never] })).toThrow(
            RangeError,
        );
        expect(() => createRedactor([] as never)).toThrow(
            new TypeError(
                'createRedactor: expected "argumentsObject" to be an object, but received an array of length 0.',
            ),
        );
    });
});
