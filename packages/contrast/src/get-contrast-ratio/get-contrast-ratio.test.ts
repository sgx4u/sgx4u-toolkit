import { describe, expect, it } from "vitest";
import { getContrastRatio, getRelativeLuminance } from "../index.js";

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
            /getContrastRatio requires an object\. Received null\./,
        );
        expect(() =>
            getContrastRatio({ foreground: 1, background: "white" } as never),
        ).toThrow(/foreground must be a string or an RGB color/);
        expect(() => getContrastRatio({} as never)).toThrow(
            /foreground must be a string or an RGB color/,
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
