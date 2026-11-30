import { describe, expect, it } from "vitest";
import { formatOctal } from "../index.js";

describe("formatOctal", () => {
    it("covers the documented behavior", () => {
        expect(formatOctal({ value: 8 })).toBe("0o10");
        expect(formatOctal({ value: 8, prefix: false })).toBe("10");
    });

    it("formats zero, a negative value, and a padded value", () => {
        expect(formatOctal({ value: 0 })).toBe("0o0");
        expect(formatOctal({ value: -8 })).toBe("-0o10");
        expect(formatOctal({ value: 8, prefix: false, minimumDigits: 4 })).toBe(
            "0010",
        );
    });

    it("returns undefined for a non-integer", () => {
        expect(formatOctal({ value: 1.5 })).toBeUndefined();
        expect(formatOctal({ value: Number.NaN })).toBeUndefined();
    });
});
