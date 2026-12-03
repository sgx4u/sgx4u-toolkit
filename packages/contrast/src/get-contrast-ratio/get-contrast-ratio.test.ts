import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
    getContrastRatio,
    getRelativeLuminance,
    parseColor,
} from "../index.js";

describe("getContrastRatio", () => {
    it("is 21 for black and white and 1 for a color on itself", () => {
        expect(
            getContrastRatio({ foreground: "black", background: "white" }),
        ).toBe(21);
        expect(
            getContrastRatio({ foreground: "white", background: "black" }),
        ).toBe(21);
        expect(
            getContrastRatio({ foreground: "#777777", background: "#777777" }),
        ).toBe(1);
        expect(
            getContrastRatio({
                foreground: { red: 12, green: 34, blue: 56, alpha: 1 },
                background: { red: 12, green: 34, blue: 56, alpha: 1 },
            }),
        ).toBe(1);
    });

    it("matches ratios from an independent WCAG 2.2 implementation", () => {
        // Reference values from culori's wcagContrast, which uses the same
        // 0.04045 sRGB threshold. #767676 on white is the known smallest
        // gray that passes AA for normal text.
        const references: ReadonlyArray<readonly [string, string, number]> = [
            ["#767676", "#ffffff", 4.542224959605253],
            ["#777777", "#ffffff", 4.478089453577214],
            ["#ff0000", "#ffffff", 3.9984767707539985],
            ["#0000ff", "#ffffff", 8.592471358428805],
            ["#808080", "#000000", 5.317210002277984],
            ["#595959", "#ffffff", 7.004729208035935],
            ["#949494", "#ffffff", 3.0334698257384747],
            ["#959595", "#ffffff", 2.9953461357088114],
        ];
        for (const [foreground, background, expected] of references) {
            expect(getContrastRatio({ foreground, background })).toBeCloseTo(
                expected,
                10,
            );
        }
    });

    it("does not round the ratio", () => {
        const ratio = getContrastRatio({
            foreground: "red",
            background: "white",
        });
        const lighter = getRelativeLuminance("white");
        const darker = getRelativeLuminance("red");
        if (
            ratio === undefined ||
            lighter === undefined ||
            darker === undefined
        ) {
            throw new Error("Expected a contrast ratio for red on white.");
        }
        expect(ratio).toBe((lighter + 0.05) / (darker + 0.05));
        expect(ratio).toBeLessThan(4.5);
        expect(ratio).not.toBe(Math.round(ratio ?? 0));
    });

    it("is symmetric for opaque colors and agrees across spellings", () => {
        const forward = getContrastRatio({
            foreground: "#112233",
            background: "hsl(200, 40%, 50%)",
        });
        const backward = getContrastRatio({
            foreground: "hsl(200, 40%, 50%)",
            background: "rgb(17, 34, 51)",
        });
        expect(forward).toBe(backward);
        expect(forward).toBeGreaterThanOrEqual(1);
        expect(forward).toBeLessThanOrEqual(21);
    });

    it("composites a translucent foreground and rejects a translucent background", () => {
        const composited = getContrastRatio({
            foreground: { red: 255, green: 127.5, blue: 127.5, alpha: 1 },
            background: "white",
        });
        expect(
            getContrastRatio({
                foreground: "rgba(255, 0, 0, 0.5)",
                background: "white",
            }),
        ).toBe(composited);
        expect(
            getContrastRatio({
                foreground: "rgba(0, 0, 0, 0)",
                background: "#336699",
            }),
        ).toBe(1);
        expect(
            getContrastRatio({
                foreground: "black",
                background: "#ffffff80",
            }),
        ).toBeUndefined();
        expect(
            getContrastRatio({
                foreground: "black",
                background: { red: 255, green: 255, blue: 255, alpha: 0.99 },
            }),
        ).toBeUndefined();
    });

    it("treats a missing alpha as opaque", () => {
        expect(
            getContrastRatio({
                foreground: { red: 0, green: 0, blue: 0 },
                background: { red: 255, green: 255, blue: 255 },
            }),
        ).toBe(21);
    });

    it("returns undefined for an unrecognized color", () => {
        expect(
            getContrastRatio({ foreground: "nope", background: "white" }),
        ).toBeUndefined();
        expect(
            getContrastRatio({ foreground: "black", background: "lab(0 0 0)" }),
        ).toBeUndefined();
        expect(
            getContrastRatio({
                foreground: { red: 0, green: 0, blue: 0, alpha: 1 },
                background: { red: 300, green: 0, blue: 0, alpha: 1 },
            }),
        ).toBeUndefined();
    });

    it("does not modify the colors", () => {
        const foreground = { red: 0, green: 0, blue: 0, alpha: 0.4 };
        const background = { red: 255, green: 255, blue: 255, alpha: 1 };
        getContrastRatio({ foreground, background });
        expect(foreground).toEqual({ red: 0, green: 0, blue: 0, alpha: 0.4 });
        expect(background).toEqual({
            red: 255,
            green: 255,
            blue: 255,
            alpha: 1,
        });
    });

    it("throws TypeError when the argument or a color has the wrong type", () => {
        expect(() => getContrastRatio(null as never)).toThrow(TypeError);
        expect(() => getContrastRatio(null as never)).toThrow(
            /getContrastRatio: expected "options" to be an object, but received null./,
        );
        expect(() => getContrastRatio([] as never)).toThrow(
            new TypeError(
                'getContrastRatio: expected "options" to be an object, but received an array of length 0.',
            ),
        );
        expect(() =>
            getContrastRatio({ foreground: 1, background: "white" } as never),
        ).toThrow(/expected "foreground" to be a string or an RGB color/);
        expect(() => getContrastRatio({} as never)).toThrow(
            /expected "foreground" to be a string or an RGB color/,
        );
    });

    it("does not throw for any color string", () => {
        expect(() =>
            getContrastRatio({
                foreground: "not a color",
                background: "👨‍👩‍👧",
            }),
        ).not.toThrow();
    });
});

const opaqueChannel = fc.integer({ min: 0, max: 255 });
const opaqueColor = fc.record({
    red: opaqueChannel,
    green: opaqueChannel,
    blue: opaqueChannel,
    alpha: fc.constant(1),
});

describe("getContrastRatio properties", () => {
    it("is symmetric and stays inside 1 to 21 for opaque colors", () => {
        fc.assert(
            fc.property(opaqueColor, opaqueColor, (foreground, background) => {
                const forward = getContrastRatio({ foreground, background });
                const backward = getContrastRatio({
                    foreground: background,
                    background: foreground,
                });
                return (
                    forward === backward &&
                    forward !== undefined &&
                    forward >= 1 &&
                    forward <= 21
                );
            }),
            { numRuns: 40, seed: 1 },
        );
    });

    it("is 1 for any opaque color on itself and 21 for black on white", () => {
        expect(
            getContrastRatio({ foreground: "black", background: "white" }),
        ).toBe(21);
        fc.assert(
            fc.property(opaqueColor, (color) => {
                return (
                    getContrastRatio({
                        foreground: color,
                        background: color,
                    }) === 1
                );
            }),
            { numRuns: 40, seed: 1 },
        );
    });

    it("gives the same ratio for hex, rgb(), and hsl() spellings", () => {
        fc.assert(
            fc.property(
                opaqueChannel,
                opaqueChannel,
                opaqueChannel,
                (red, green, blue) => {
                    const hex = `#${[red, green, blue]
                        .map((channel) => channel.toString(16).padStart(2, "0"))
                        .join("")}`;
                    const rgb = `rgb(${red}, ${green}, ${blue})`;
                    const background = "#123456";
                    return (
                        getContrastRatio({ foreground: hex, background }) ===
                        getContrastRatio({ foreground: rgb, background })
                    );
                },
            ),
            { numRuns: 40, seed: 1 },
        );
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 359 }),
                fc.integer({ min: 0, max: 100 }),
                fc.integer({ min: 0, max: 100 }),
                (hue, saturation, lightness) => {
                    const hsl = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
                    const parsed = parseColor(hsl);
                    if (parsed === undefined) return false;
                    const rgb = `rgb(${parsed.red}, ${parsed.green}, ${parsed.blue})`;
                    return (
                        getContrastRatio({
                            foreground: hsl,
                            background: "white",
                        }) ===
                        getContrastRatio({
                            foreground: rgb,
                            background: "white",
                        })
                    );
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
                    getContrastRatio({ foreground, background });
                    return true;
                },
            ),
            { numRuns: 40, seed: 1 },
        );
    });
});
