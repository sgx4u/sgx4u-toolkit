import { describe, expect, it } from "vitest";
import { isSafeNumberBigInt } from "../index.js";

describe("isSafeNumberBigInt", () => {
    it("accepts bigints inside the safe integer range, including the bounds", () => {
        expect(isSafeNumberBigInt(0n)).toBe(true);
        expect(isSafeNumberBigInt(1n)).toBe(true);
        expect(isSafeNumberBigInt(BigInt(Number.MAX_SAFE_INTEGER))).toBe(true);
        expect(isSafeNumberBigInt(BigInt(Number.MIN_SAFE_INTEGER))).toBe(true);
    });

    it("rejects a bigint outside the safe integer range", () => {
        expect(isSafeNumberBigInt(BigInt(Number.MAX_SAFE_INTEGER) + 1n)).toBe(
            false,
        );
        expect(isSafeNumberBigInt(BigInt(Number.MIN_SAFE_INTEGER) - 1n)).toBe(
            false,
        );
    });
});
