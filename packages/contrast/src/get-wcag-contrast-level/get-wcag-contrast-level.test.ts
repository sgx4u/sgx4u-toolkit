import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { getWCAGContrastLevel, meetsWCAGContrast } from "../index.js";

describe("getWCAGContrastLevel", () => {
    it("reports AAA for black on white and fail for a color on itself", () => {
        expect(
            getWCAGContrastLevel({ foreground: "black", background: "white" }),
        ).toBe("AAA");
        expect(
            getWCAGContrastLevel({
                foreground: "#123456",
                background: "#123456",
            }),
        ).toBe("fail");
    });

    it("reports the strongest level for the usage", () => {
        expect(
            getWCAGContrastLevel({
                foreground: "red",
                background: "white",
                usage: "normal-text",
            }),
        ).toBe("fail");
        expect(
            getWCAGContrastLevel({
                foreground: "red",
                background: "white",
                usage: "large-text",
            }),
        ).toBe("AA");
        expect(
            getWCAGContrastLevel({
                foreground: "red",
                background: "white",
                usage: "non-text",
            }),
        ).toBe("AAA");
    });

    it("returns undefined for an unrecognized color or a translucent background", () => {
        expect(
            getWCAGContrastLevel({ foreground: "black", background: "nope" }),
        ).toBeUndefined();
        expect(
            getWCAGContrastLevel({
                foreground: "black",
                background: { red: 255, green: 255, blue: 255, alpha: 0.2 },
            }),
        ).toBeUndefined();
    });

    it("throws TypeError when usage is not a known value", () => {
        expect(() => getWCAGContrastLevel(null as never)).toThrow(TypeError);
        expect(() => getWCAGContrastLevel([] as never)).toThrow(
            new TypeError(
                'getWCAGContrastLevel: expected "options" to be an object, but received an array of length 0.',
            ),
        );
        expect(() =>
            getWCAGContrastLevel({
                foreground: "black",
                background: "white",
                usage: "body" as never,
            }),
        ).toThrow(
            /getWCAGContrastLevel: expected "usage" to be "normal-text", "large-text", or "non-text", but received "body"./,
        );
    });
});

const opaqueChannel = fc.integer({ min: 0, max: 255 });
const opaqueColor = fc.record({
    red: opaqueChannel,
    green: opaqueChannel,
    blue: opaqueChannel,
    alpha: fc.constant(1),
});
const contrastUsage = fc.constantFrom(
    "normal-text" as const,
    "large-text" as const,
    "non-text" as const,
);

describe("getWCAGContrastLevel properties", () => {
    it("matches the strongest threshold the ratio meets", () => {
        fc.assert(
            fc.property(
                opaqueColor,
                opaqueColor,
                contrastUsage,
                (foreground, background, usage) => {
                    const rating = getWCAGContrastLevel({
                        foreground,
                        background,
                        usage,
                    });
                    const meetsAaa = meetsWCAGContrast({
                        foreground,
                        background,
                        level: "AAA",
                        usage,
                    });
                    const meetsAa = meetsWCAGContrast({
                        foreground,
                        background,
                        level: "AA",
                        usage,
                    });
                    if (rating === undefined) {
                        return meetsAaa === undefined && meetsAa === undefined;
                    }
                    if (rating === "AAA") return meetsAaa === true;
                    if (rating === "AA") {
                        return meetsAa === true && meetsAaa === false;
                    }
                    return meetsAa === false;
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
                    getWCAGContrastLevel({ foreground, background });
                    return true;
                },
            ),
            { numRuns: 40, seed: 1 },
        );
    });
});
