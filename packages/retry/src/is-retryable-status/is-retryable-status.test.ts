import { describe, expect, it } from "vitest";
import { isRetryableStatus } from "../index.js";

describe("isRetryableStatus", () => {
    it("retries the default gateway and rate-limit statuses", () => {
        for (const status of [408, 429, 500, 502, 503, 504]) {
            expect(isRetryableStatus(status)).toBe(true);
            expect(isRetryableStatus(status, "default")).toBe(true);
        }
    });

    it("leaves client errors and success statuses alone", () => {
        for (const status of [200, 201, 204, 400, 401, 403, 404, 409, 529]) {
            expect(isRetryableStatus(status)).toBe(false);
        }
    });

    it("adds 409 and 529 for the llm preset", () => {
        expect(isRetryableStatus(409, "llm")).toBe(true);
        expect(isRetryableStatus(529, "llm")).toBe(true);
        expect(isRetryableStatus(403, "llm")).toBe(false);
        expect(isRetryableStatus(429, "llm")).toBe(true);
    });

    it("returns false for a non-integer status", () => {
        expect(isRetryableStatus(0)).toBe(false);
        expect(isRetryableStatus(-1)).toBe(false);
        expect(isRetryableStatus(429.5)).toBe(false);
        expect(isRetryableStatus(Number.NaN)).toBe(false);
        expect(isRetryableStatus(Number.POSITIVE_INFINITY)).toBe(false);
        expect(isRetryableStatus("429" as never)).toBe(false);
        expect(isRetryableStatus(undefined as never)).toBe(false);
    });

    it("throws when the preset is not a known name", () => {
        expect(() => isRetryableStatus(429, "fast" as never)).toThrow(
            TypeError,
        );
        expect(() => isRetryableStatus(429, "fast" as never)).toThrow(/preset/);
    });
});
