import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { getRelativeLuminance } from "../index.js";

describe("getRelativeLuminance", () => {
    it("returns 0 for black and 1 for white", () => {
        expect(getRelativeLuminance("#000000")).toBe(0);
        expect(getRelativeLuminance("black")).toBe(0);
        expect(getRelativeLuminance("#ffffff")).toBe(1);
        expect(getRelativeLuminance("white")).toBe(1);
        expect(
            getRelativeLuminance({ red: 0, green: 0, blue: 0, alpha: 1 }),
        ).toBe(0);
    });

    it("weights the primary channels with the WCAG coefficients", () => {
        expect(
            getRelativeLuminance({ red: 255, green: 0, blue: 0, alpha: 1 }),
        ).toBe(0.2126);
        expect(
            getRelativeLuminance({ red: 0, green: 255, blue: 0, alpha: 1 }),
        ).toBe(0.7152);
        expect(
            getRelativeLuminance({ red: 0, green: 0, blue: 255, alpha: 1 }),
        ).toBe(0.0722);
    });

    it("agrees for hex, rgb, and hsl spellings of the same color", () => {
        const luminance = getRelativeLuminance("#ff0000");
        expect(getRelativeLuminance("rgb(255, 0, 0)")).toBe(luminance);
        expect(getRelativeLuminance("hsl(0, 100%, 50%)")).toBe(luminance);
        expect(getRelativeLuminance("red")).toBe(luminance);
    });

    it("ignores alpha and treats a missing alpha as opaque", () => {
        expect(getRelativeLuminance("transparent")).toBe(0);
        expect(getRelativeLuminance("#00000000")).toBe(0);
        expect(getRelativeLuminance({ red: 255, green: 255, blue: 255 })).toBe(
            1,
        );
    });

    it("uses 0.04045 and matches 0.03928 for every 8-bit channel", () => {
        for (let channel = 0; channel < 256; channel += 1) {
            const encoded = channel / 255;
            const current =
                encoded <= 0.04045
                    ? encoded / 12.92
                    : ((encoded + 0.055) / 1.055) ** 2.4;
            const older =
                encoded <= 0.03928
                    ? encoded / 12.92
                    : ((encoded + 0.055) / 1.055) ** 2.4;
            expect(current).toBe(older);
            expect(
                getRelativeLuminance({
                    red: channel,
                    green: 0,
                    blue: 0,
                    alpha: 1,
                }),
            ).toBe(0.2126 * current);
        }
    });

    it("returns undefined for an unrecognized color or a channel outside 0 to 255", () => {
        expect(getRelativeLuminance("nope")).toBeUndefined();
        expect(getRelativeLuminance("currentcolor")).toBeUndefined();
        expect(
            getRelativeLuminance({ red: 256, green: 0, blue: 0, alpha: 1 }),
        ).toBeUndefined();
        expect(
            getRelativeLuminance({ red: -1, green: 0, blue: 0, alpha: 1 }),
        ).toBeUndefined();
        expect(
            getRelativeLuminance({
                red: Number.NaN,
                green: 0,
                blue: 0,
                alpha: 1,
            }),
        ).toBeUndefined();
        expect(
            getRelativeLuminance({
                red: 0,
                green: 0,
                blue: 0,
                alpha: 1.1,
            }),
        ).toBeUndefined();
        expect(
            getRelativeLuminance({
                red: Number.POSITIVE_INFINITY,
                green: 0,
                blue: 0,
                alpha: 1,
            }),
        ).toBeUndefined();
    });

    it("does not modify the color object", () => {
        const color = { red: 10, green: 20, blue: 30, alpha: 0.5 };
        const frozen = Object.freeze({ ...color });
        getRelativeLuminance(frozen);
        expect(color).toEqual({ red: 10, green: 20, blue: 30, alpha: 0.5 });
    });

    it("throws TypeError when color has the wrong type", () => {
        expect(() => getRelativeLuminance(1 as never)).toThrow(TypeError);
        expect(() => getRelativeLuminance(1 as never)).toThrow(
            /getRelativeLuminance: expected "color" to be a string or an RGB color, but received 1./,
        );
        expect(() => getRelativeLuminance(null as never)).toThrow(
            /received null/,
        );
        expect(() => getRelativeLuminance([] as never)).toThrow(
            new TypeError(
                'getRelativeLuminance: expected "color" to be a string or an RGB color, but received an array of length 0.',
            ),
        );
        expect(() => getRelativeLuminance({ red: "255" } as never)).toThrow(
            /expected "color.red", "color.green", and "color.blue" to be numbers/,
        );
        expect(() =>
            getRelativeLuminance({
                red: 0,
                green: 0,
                blue: 0,
                alpha: "1",
            } as never),
        ).toThrow(/expected "color.alpha" to be a number, but received "1"./);
    });
});

const opaqueChannel = fc.integer({ min: 0, max: 255 });

describe("getRelativeLuminance properties", () => {
    it("stays inside 0 to 1", () => {
        fc.assert(
            fc.property(
                opaqueChannel,
                opaqueChannel,
                opaqueChannel,
                (red, green, blue) => {
                    const luminance = getRelativeLuminance({
                        red,
                        green,
                        blue,
                        alpha: 1,
                    });
                    return (
                        luminance !== undefined &&
                        luminance >= 0 &&
                        luminance <= 1
                    );
                },
            ),
            { numRuns: 40, seed: 1 },
        );
    });

    it("is monotonic in each channel", () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 254 }),
                opaqueChannel,
                opaqueChannel,
                (channel, other, another) => {
                    const redLower = getRelativeLuminance({
                        red: channel,
                        green: other,
                        blue: another,
                        alpha: 1,
                    });
                    const redHigher = getRelativeLuminance({
                        red: channel + 1,
                        green: other,
                        blue: another,
                        alpha: 1,
                    });
                    const greenLower = getRelativeLuminance({
                        red: other,
                        green: channel,
                        blue: another,
                        alpha: 1,
                    });
                    const greenHigher = getRelativeLuminance({
                        red: other,
                        green: channel + 1,
                        blue: another,
                        alpha: 1,
                    });
                    const blueLower = getRelativeLuminance({
                        red: other,
                        green: another,
                        blue: channel,
                        alpha: 1,
                    });
                    const blueHigher = getRelativeLuminance({
                        red: other,
                        green: another,
                        blue: channel + 1,
                        alpha: 1,
                    });
                    return (
                        redLower !== undefined &&
                        redHigher !== undefined &&
                        greenLower !== undefined &&
                        greenHigher !== undefined &&
                        blueLower !== undefined &&
                        blueHigher !== undefined &&
                        redHigher >= redLower &&
                        greenHigher >= greenLower &&
                        blueHigher >= blueLower
                    );
                },
            ),
            { numRuns: 40, seed: 1 },
        );
    });

    it("does not throw for any string", () => {
        fc.assert(
            fc.property(fc.string({ maxLength: 24 }), (value) => {
                getRelativeLuminance(value);
                return true;
            }),
            { numRuns: 40, seed: 1 },
        );
    });
});
