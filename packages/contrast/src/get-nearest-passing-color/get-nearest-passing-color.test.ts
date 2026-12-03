import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
    getNearestPassingColor,
    meetsWcagContrast,
    parseColor,
} from "../index.js";

describe("getNearestPassingColor", () => {
    it("returns the normalized foreground when it already passes", () => {
        expect(
            getNearestPassingColor({
                foreground: "black",
                background: "white",
            }),
        ).toBe("#000000");
        expect(
            getNearestPassingColor({
                foreground: "#FFFFFF",
                background: "#000000",
                level: "AAA",
            }),
        ).toBe("#ffffff");
        expect(
            getNearestPassingColor({
                foreground: "hsl(0, 0%, 0%)",
                background: "white",
            }),
        ).toBe("#000000");
        expect(
            getNearestPassingColor({
                foreground: "red",
                background: "white",
                usage: "large-text",
            }),
        ).toBe("#ff0000");
    });

    it("moves red on white toward black and keeps it red", () => {
        expect(
            getNearestPassingColor({
                foreground: "red",
                background: "white",
            }),
        ).toBe("#ee0000");
        expect(
            getNearestPassingColor({
                foreground: "red",
                background: "white",
                level: "AAA",
            }),
        ).toBe("#b60000");
        const parsed = parseColor("#ee0000");
        expect(parsed?.green).toBe(0);
        expect(parsed?.blue).toBe(0);
    });

    it("keeps a neutral gray neutral", () => {
        const result = getNearestPassingColor({
            foreground: "#c8c8c8",
            background: "white",
        });
        const parsed = parseColor(result ?? "");
        expect(parsed).toBeDefined();
        expect(parsed?.red).toBe(parsed?.green);
        expect(parsed?.green).toBe(parsed?.blue);
        expect(
            meetsWcagContrast({
                foreground: result ?? "",
                background: "white",
            }),
        ).toBe(true);
    });

    it("searches both darker and lighter when each can pass", () => {
        const background = { red: 118, green: 118, blue: 118, alpha: 1 };
        const darker = getNearestPassingColor({
            foreground: { red: 90, green: 90, blue: 90, alpha: 1 },
            background,
        });
        const lighter = getNearestPassingColor({
            foreground: { red: 200, green: 200, blue: 200, alpha: 1 },
            background,
        });
        const darkerParsed = parseColor(darker ?? "");
        const lighterParsed = parseColor(lighter ?? "");
        expect(darkerParsed?.red).toBeLessThan(90);
        expect(lighterParsed?.red).toBeGreaterThan(200);
        expect(
            meetsWcagContrast({ foreground: darker ?? "", background }),
        ).toBe(true);
        expect(
            meetsWcagContrast({ foreground: lighter ?? "", background }),
        ).toBe(true);
    });

    it("returns the lighter color when both directions pass with an equal lightness delta", () => {
        // These fractional gray channels were constructed so the search
        // toward black and toward white move lightness by the same amount.
        const channel = 82.4881573907133;
        expect(
            getNearestPassingColor({
                foreground: {
                    red: channel,
                    green: channel,
                    blue: channel,
                    alpha: 1,
                },
                background: { red: 92, green: 92, blue: 92, alpha: 1 },
                level: "AA",
                usage: "large-text",
            }),
        ).toBe("#aeaeae");
    });

    it("adjusts a blue that fails, which has a negative OKLab hue before wrapping", () => {
        const result = getNearestPassingColor({
            foreground: "#8888ff",
            background: "white",
        });
        const parsed = parseColor(result ?? "");
        expect(parsed?.blue).toBeGreaterThan(parsed?.red ?? 0);
        expect(
            meetsWcagContrast({
                foreground: result ?? "",
                background: "white",
            }),
        ).toBe(true);
    });

    it("lightens a dark foreground on black", () => {
        const result = getNearestPassingColor({
            foreground: "#202020",
            background: "black",
        });
        const parsed = parseColor(result ?? "");
        expect(parsed).toBeDefined();
        expect((parsed?.red ?? 0) > 0x20).toBe(true);
        expect(
            meetsWcagContrast({
                foreground: result ?? "",
                background: "black",
            }),
        ).toBe(true);
    });

    it("returns undefined when neither black nor white can reach the threshold", () => {
        expect(
            getNearestPassingColor({
                foreground: "#808080",
                background: "#808080",
                level: "AAA",
            }),
        ).toBeUndefined();
    });

    it("returns the composited color when a translucent foreground already passes", () => {
        expect(
            getNearestPassingColor({
                foreground: "rgba(0, 0, 0, 0.95)",
                background: "white",
                level: "AAA",
            }),
        ).toBe("#0d0d0d");
    });

    it("passes meetsWcagContrast whenever it returns a color", () => {
        const cases = [
            { foreground: "orange", background: "white" },
            { foreground: "#0080ff", background: "black" },
            { foreground: "#ff0080", background: "yellow" },
            {
                foreground: "#444444",
                background: "white",
                level: "AAA" as const,
                usage: "large-text" as const,
            },
            {
                foreground: "navy",
                background: "#eeeeee",
                usage: "non-text" as const,
            },
        ];
        for (const options of cases) {
            const result = getNearestPassingColor(options);
            expect(result).toMatch(/^#[0-9a-f]{6}$/);
            expect(
                meetsWcagContrast({ ...options, foreground: result ?? "" }),
            ).toBe(true);
            const parsed = parseColor(result ?? "");
            const roundTrip = `#${[parsed?.red, parsed?.green, parsed?.blue]
                .map((channel) => (channel ?? 0).toString(16).padStart(2, "0"))
                .join("")}`;
            expect(roundTrip).toBe(result);
        }
    });

    it("returns the same color for the same input and does not modify it", () => {
        const options = {
            foreground: { red: 255, green: 128, blue: 0, alpha: 1 },
            background: { red: 255, green: 255, blue: 255, alpha: 1 },
        };
        const first = getNearestPassingColor(options);
        const second = getNearestPassingColor(options);
        expect(first).toBe(second);
        expect(options.foreground).toEqual({
            red: 255,
            green: 128,
            blue: 0,
            alpha: 1,
        });
    });

    it("returns undefined for a bad color or a translucent background", () => {
        expect(
            getNearestPassingColor({
                foreground: "nope",
                background: "white",
            }),
        ).toBeUndefined();
        expect(
            getNearestPassingColor({
                foreground: "black",
                background: "rgba(255, 255, 255, 0.4)",
            }),
        ).toBeUndefined();
        expect(
            getNearestPassingColor({
                foreground: "currentcolor",
                background: "white",
            }),
        ).toBeUndefined();
    });

    it("does not throw for any color string", () => {
        expect(() =>
            getNearestPassingColor({
                foreground: "oklch(0.5 0.2 40)",
                background: "👨‍👩‍👧",
            }),
        ).not.toThrow();
    });

    it("throws TypeError for a bad argument, level, or usage", () => {
        expect(() => getNearestPassingColor(null as never)).toThrow(TypeError);
        expect(() => getNearestPassingColor([] as never)).toThrow(
            new TypeError(
                'getNearestPassingColor: expected "options" to be an object, but received an array of length 0.',
            ),
        );
        expect(() =>
            getNearestPassingColor({
                foreground: "red",
                background: "white",
                level: "A" as never,
            }),
        ).toThrow(/expected "level" to be "AA" or "AAA", but received "A"./);
        expect(() =>
            getNearestPassingColor({
                foreground: "nope",
                background: "white",
                usage: false as never,
            }),
        ).toThrow(
            /expected "usage" to be "normal-text", "large-text", or "non-text"/,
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
const contrastLevel = fc.constantFrom("AA" as const, "AAA" as const);
const contrastUsage = fc.constantFrom(
    "normal-text" as const,
    "large-text" as const,
    "non-text" as const,
);

describe("getNearestPassingColor properties", () => {
    it("passes the same options whenever it returns a color", () => {
        fc.assert(
            fc.property(
                opaqueColor,
                opaqueColor,
                contrastLevel,
                contrastUsage,
                (foreground, background, level, usage) => {
                    const result = getNearestPassingColor({
                        foreground,
                        background,
                        level,
                        usage,
                    });
                    if (result === undefined) return true;
                    const parsed = parseColor(result);
                    const roundTrip = `#${[
                        parsed?.red,
                        parsed?.green,
                        parsed?.blue,
                    ]
                        .map((channel) =>
                            (channel ?? 0).toString(16).padStart(2, "0"),
                        )
                        .join("")}`;
                    return (
                        /^#[0-9a-f]{6}$/.test(result) &&
                        roundTrip === result &&
                        meetsWcagContrast({
                            foreground: result,
                            background,
                            level,
                            usage,
                        }) === true
                    );
                },
            ),
            { numRuns: 20, seed: 1 },
        );
    });

    it("returns the same color for the same input", () => {
        fc.assert(
            fc.property(
                opaqueColor,
                opaqueColor,
                contrastLevel,
                contrastUsage,
                (foreground, background, level, usage) => {
                    const options = { foreground, background, level, usage };
                    return (
                        getNearestPassingColor(options) ===
                        getNearestPassingColor(options)
                    );
                },
            ),
            { numRuns: 15, seed: 1 },
        );
    });

    it("does not throw for any string", () => {
        fc.assert(
            fc.property(
                fc.string({ maxLength: 16 }),
                fc.string({ maxLength: 16 }),
                (foreground, background) => {
                    getNearestPassingColor({ foreground, background });
                    return true;
                },
            ),
            { numRuns: 20, seed: 1 },
        );
    });
});
