import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { areConfusable } from "../index.js";

describe("areConfusable", () => {
    it("is true when the skeletons match and the strings differ", () => {
        expect(areConfusable({ first: "a", second: "\u0430" })).toBe(true);
        expect(
            areConfusable({ first: "paypal", second: "p\u0430yp\u0430l" }),
        ).toBe(true);
    });

    it("sees through default-ignorable characters", () => {
        expect(areConfusable({ first: "paypal", second: "pay\u200Bpal" })).toBe(
            true,
        );
        expect(
            areConfusable({ first: "paypal", second: "p\u0430y\u00ADpal" }),
        ).toBe(true);
        expect(areConfusable({ first: "a", second: "a\u200B" })).toBe(true);
        expect(areConfusable({ first: "a\u200B", second: "a\u2060" })).toBe(
            true,
        );
    });

    it("is false for identical strings", () => {
        expect(areConfusable({ first: "paypal", second: "paypal" })).toBe(
            false,
        );
        expect(areConfusable({ first: "", second: "" })).toBe(false);
    });

    it("is symmetric", () => {
        const first = "scope";
        const second = "\u0455cope";
        expect(areConfusable({ first, second })).toBe(
            areConfusable({ first: second, second: first }),
        );
    });

    it("is false when the skeletons differ", () => {
        expect(areConfusable({ first: "cat", second: "dog" })).toBe(false);
    });

    it("does not throw for a lone surrogate", () => {
        expect(areConfusable({ first: "\uD800", second: "a" })).toBe(false);
    });

    it("is symmetric and false for identical strings, for any pair", () => {
        fc.assert(
            fc.property(
                fc.string({ maxLength: 16 }),
                fc.string({ maxLength: 16 }),
                (first, second) => {
                    expect(() =>
                        areConfusable({ first: `${first}\uD800`, second }),
                    ).not.toThrow();
                    expect(areConfusable({ first, second })).toBe(
                        areConfusable({ first: second, second: first }),
                    );
                    expect(areConfusable({ first, second: first })).toBe(false);
                },
            ),
            { seed: 20261130 },
        );
    });

    it("throws TypeError when the argument or a string is invalid", () => {
        expect(() =>
            areConfusable(null as unknown as { first: string; second: string }),
        ).toThrow(TypeError);
        expect(() =>
            areConfusable({ first: 1 as unknown as string, second: "a" }),
        ).toThrow(/expected "options.first" to be a string/);
    });
});
