import { describe, expect, it } from "vitest";
import { formatBinary } from "../index.js";

describe("formatBinary", () => {
    it("covers the documented behavior", () => {
        expect(formatBinary({ value: 5 })).toBe("0b101");
        expect(formatBinary({ value: 5, prefix: false })).toBe("101");
    });

    it("formats zero, a negative value, and a padded value", () => {
        expect(formatBinary({ value: 0 })).toBe("0b0");
        expect(formatBinary({ value: -5 })).toBe("-0b101");
        expect(
            formatBinary({ value: 5, prefix: false, minimumDigits: 6 }),
        ).toBe("000101");
    });

    it("returns undefined for a non-integer", () => {
        expect(formatBinary({ value: 1.5 })).toBeUndefined();
        expect(formatBinary({ value: Number.NaN })).toBeUndefined();
    });
});
