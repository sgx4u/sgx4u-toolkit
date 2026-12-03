import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { describeReceived } from "../describe-received/describe-received.js";
import { formatExpectedError } from "./format-expected-error.js";

describe("formatExpectedError", () => {
    it("names the function, parameter, expected wording, and received value", () => {
        function parse() {
            return undefined;
        }

        expect(
            formatExpectedError(
                "take",
                "count",
                "a non-negative integer",
                parse,
            ),
        ).toBe(
            'take: expected "count" to be a non-negative integer, but received a function named parse.',
        );
    });

    it("quotes an option path that includes dots and indexes", () => {
        expect(
            formatExpectedError(
                "retry",
                "options.maxAttempts",
                "a positive integer",
                -1,
            ),
        ).toBe(
            'retry: expected "options.maxAttempts" to be a positive integer, but received -1.',
        );
        expect(
            formatExpectedError("detect", "detectors[2]", "a function", "no"),
        ).toBe(
            'detect: expected "detectors[2]" to be a function, but received "no".',
        );
    });

    it("uses describeReceived for the received value", () => {
        expect(
            formatExpectedError("take", "count", "a number", [1, 2, 3]),
        ).toBe(
            'take: expected "count" to be a number, but received an array of length 3.',
        );
    });

    it("matches the message shape for every input and never throws", () => {
        fc.assert(
            fc.property(
                fc.string(),
                fc.string(),
                fc.string(),
                fc.anything(),
                (functionName, parameterPath, expected, value) => {
                    const message = formatExpectedError(
                        functionName,
                        parameterPath,
                        expected,
                        value,
                    );
                    return (
                        message ===
                        `${functionName}: expected "${parameterPath}" to be ${expected}, but received ${describeReceived(value)}.`
                    );
                },
            ),
        );
    });
});
