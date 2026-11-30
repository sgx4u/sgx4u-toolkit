import { describe, expect, it } from "vitest";
import { maskValue } from "./mask-value.util.js";
import { maskWith } from "./validated-mask.util.js";

describe("maskValue", () => {
    it.each([
        { scenario: "an empty value", value: "", expected: "" },
        {
            scenario: "a value of 11 characters",
            value: "abcdefghijk",
            expected: "***********",
        },
        {
            scenario: "a value of 12 characters",
            value: "abcdefghijkl",
            expected: "********ijkl",
        },
    ])("masks $scenario", ({ value, expected }) => {
        expect(maskValue(value)).toBe(expected);
    });
});

describe("maskWith", () => {
    it("uses the validator's mask when it accepts the value", () => {
        expect(maskWith((value) => `#${value}`)("ab")).toBe("#ab");
    });

    it("hides every character when the validator's mask rejects the value", () => {
        expect(maskWith(() => undefined)("secret")).toBe("******");
    });
});
