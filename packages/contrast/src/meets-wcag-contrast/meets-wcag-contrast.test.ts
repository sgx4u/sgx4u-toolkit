import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { getContrastRatio, meetsWcagContrast } from "../index.js";

describe("meetsWcagContrast", () => {
    it("passes black on white for every level and usage", () => {
        expect(
            meetsWcagContrast({ foreground: "black", background: "white" }),
        ).toBe(true);
        expect(
            meetsWcagContrast({
                foreground: "black",
                background: "white",
                level: "AAA",
                usage: "normal-text",
            }),
        ).toBe(true);
        expect(
            meetsWcagContrast({
                foreground: "black",
                background: "white",
                level: "AAA",
                usage: "large-text",
            }),
        ).toBe(true);
        expect(
            meetsWcagContrast({
                foreground: "black",
                background: "white",
                level: "AA",
                usage: "non-text",
            }),
        ).toBe(true);
    });

    it("defaults to AA normal text, so red on white fails unless usage is large-text", () => {
        expect(
            meetsWcagContrast({ foreground: "red", background: "white" }),
        ).toBe(false);
        expect(
            meetsWcagContrast({
                foreground: "red",
                background: "white",
                usage: "large-text",
            }),
        ).toBe(true);
    });

    it("fails a color on itself", () => {
        expect(
            meetsWcagContrast({ foreground: "#445566", background: "#445566" }),
        ).toBe(false);
        expect(
            meetsWcagContrast({
                foreground: "#445566",
                background: "#445566",
                level: "AA",
                usage: "non-text",
            }),
        ).toBe(false);
    });

    it("uses 4.5 for normal text, 3 for large text, and does not round up", () => {
        expect(
            meetsWcagContrast({
                foreground: "red",
                background: "white",
                level: "AA",
                usage: "normal-text",
            }),
        ).toBe(false);
        expect(
            meetsWcagContrast({
                foreground: "red",
                background: "white",
                level: "AA",
                usage: "large-text",
            }),
        ).toBe(true);
        expect(
            meetsWcagContrast({
                foreground: "red",
                background: "white",
                level: "AAA",
                usage: "large-text",
            }),
        ).toBe(false);

        let previousRatio = 21;
        for (let channel = 0; channel < 256; channel += 1) {
            const foreground = {
                red: channel,
                green: channel,
                blue: channel,
                alpha: 1,
            };
            const ratio = getContrastRatio({
                foreground,
                background: "white",
            });
            const passes = meetsWcagContrast({
                foreground,
                background: "white",
                level: "AA",
                usage: "normal-text",
            });
            expect(ratio).toBeDefined();
            expect(passes).toBe((ratio ?? 0) >= 4.5);
            expect(ratio ?? 0).toBeLessThanOrEqual(previousRatio);
            previousRatio = ratio ?? 0;
        }
    });

    it("uses 3 for non-text at both AA and AAA", () => {
        const options = {
            foreground: "red",
            background: "white",
            usage: "non-text" as const,
        };
        expect(meetsWcagContrast({ ...options, level: "AA" })).toBe(true);
        expect(meetsWcagContrast({ ...options, level: "AAA" })).toBe(true);
        expect(
            meetsWcagContrast({
                foreground: "#cccccc",
                background: "white",
                level: "AAA",
                usage: "non-text",
            }),
        ).toBe(false);
    });

    it("returns undefined when a color is unrecognized or the background is translucent", () => {
        expect(
            meetsWcagContrast({ foreground: "nope", background: "white" }),
        ).toBeUndefined();
        expect(
            meetsWcagContrast({
                foreground: "black",
                background: "rgba(255, 255, 255, 0.5)",
            }),
        ).toBeUndefined();
    });

    it("does not modify the argument", () => {
        const options = {
            foreground: { red: 0, green: 0, blue: 0, alpha: 1 },
            background: { red: 255, green: 255, blue: 255, alpha: 1 },
            level: "AA" as const,
        };
        meetsWcagContrast(options);
        expect(options.foreground).toEqual({
            red: 0,
            green: 0,
            blue: 0,
            alpha: 1,
        });
    });

    it("throws TypeError for a bad argument, level, or usage", () => {
        expect(() => meetsWcagContrast(undefined as never)).toThrow(TypeError);
        expect(() => meetsWcagContrast("AA" as never)).toThrow(
            /meetsWcagContrast: expected "options" to be an object/,
        );
        expect(() => meetsWcagContrast([] as never)).toThrow(
            new TypeError(
                'meetsWcagContrast: expected "options" to be an object, but received an array of length 0.',
            ),
        );
        expect(() =>
            meetsWcagContrast({
                foreground: "black",
                background: "white",
                level: "A" as never,
            }),
        ).toThrow(/expected "level" to be "AA" or "AAA", but received "A"./);
        expect(() =>
            meetsWcagContrast({
                foreground: "black",
                background: "white",
                usage: "text" as never,
            }),
        ).toThrow(
            /expected "usage" to be "normal-text", "large-text", or "non-text"/,
        );
        expect(() =>
            meetsWcagContrast({
                foreground: "nope",
                background: "white",
                level: 1 as never,
            }),
        ).toThrow(/expected "level" to be "AA" or "AAA", but received 1./);
    });
});

const opaqueChannel = fc.integer({ min: 0, max: 255 });
const opaqueColor = fc.record({
    red: opaqueChannel,
    green: opaqueChannel,
    blue: opaqueChannel,
    alpha: fc.constant(1),
});
const contrastLevel = fc.constantFrom("AA" as const, "AAA" as const);
const contrastUsage = fc.constantFrom(
    "normal-text" as const,
    "large-text" as const,
    "non-text" as const,
);

describe("meetsWcagContrast properties", () => {
    it("agrees with the unrounded ratio and the threshold", () => {
        const thresholds = {
            "normal-text": { AA: 4.5, AAA: 7 },
            "large-text": { AA: 3, AAA: 4.5 },
            "non-text": { AA: 3, AAA: 3 },
        };
        fc.assert(
            fc.property(
                opaqueColor,
                opaqueColor,
                contrastLevel,
                contrastUsage,
                (foreground, background, level, usage) => {
                    const ratio = getContrastRatio({ foreground, background });
                    const passes = meetsWcagContrast({
                        foreground,
                        background,
                        level,
                        usage,
                    });
                    if (ratio === undefined) return passes === undefined;
                    return passes === ratio >= thresholds[usage][level];
                },
            ),
            { numRuns: 40, seed: 1 },
        );
    });

    it("does not throw for any string", () => {
        fc.assert(
            fc.property(
                fc.string({ maxLength: 24 }),
                fc.string({ maxLength: 24 }),
                (foreground, background) => {
                    meetsWcagContrast({ foreground, background });
                    return true;
                },
            ),
            { numRuns: 40, seed: 1 },
        );
    });
});
