import { describe, expect, it } from "vitest";
import { getLocalTimeZone, isValidTimeZone } from "../index.js";

describe("getLocalTimeZone", () => {
    it("returns the zone Intl reports on this call", () => {
        expect(getLocalTimeZone()).toBe(
            new Intl.DateTimeFormat().resolvedOptions().timeZone,
        );
    });

    it("returns a non-empty IANA name this process can use", () => {
        const timeZone = getLocalTimeZone();
        expect(timeZone.length).toBeGreaterThan(0);
        expect(isValidTimeZone(timeZone)).toBe(true);
    });
});
