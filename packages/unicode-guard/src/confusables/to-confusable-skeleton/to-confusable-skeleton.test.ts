import { describe, expect, it } from "vitest";
import { toConfusableSkeleton } from "../index.js";

describe("toConfusableSkeleton", () => {
    it("maps a cyrillic look-alike onto the latin prototype", () => {
        expect(toConfusableSkeleton("\u0430")).toBe(toConfusableSkeleton("a"));
        expect(toConfusableSkeleton("p\u0430yp\u0430l")).toBe(
            toConfusableSkeleton("paypal"),
        );
    });

    it("is idempotent", () => {
        const samples = ["paypal", "p\u0430yp\u0430l", "Café", ""];
        for (const sample of samples) {
            const skeleton = toConfusableSkeleton(sample);
            expect(toConfusableSkeleton(skeleton)).toBe(skeleton);
        }
    });

    it("returns an empty string for an empty string and leaves an unmapped character", () => {
        expect(toConfusableSkeleton("")).toBe("");
        expect(toConfusableSkeleton(" ")).toBe(" ");
    });

    it("does not throw for a lone surrogate", () => {
        expect(toConfusableSkeleton("\uD800")).toBe("\uD800");
    });

    it("throws TypeError when text is not a string", () => {
        expect(() => toConfusableSkeleton(1 as unknown as string)).toThrow(
            TypeError,
        );
    });
});
