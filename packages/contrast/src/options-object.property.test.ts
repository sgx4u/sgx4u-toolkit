import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { getContrastRatio } from "./get-contrast-ratio/get-contrast-ratio.js";
import { getNearestPassingColor } from "./get-nearest-passing-color/get-nearest-passing-color.js";
import { getRelativeLuminance } from "./get-relative-luminance/get-relative-luminance.js";
import { getWCAGContrastLevel } from "./get-wcag-contrast-level/get-wcag-contrast-level.js";
import { meetsWCAGContrast } from "./meets-wcag-contrast/meets-wcag-contrast.js";

const optionsFunctions: ReadonlyArray<{
    name: string;
    fn: (input: never) => unknown;
}> = [
    { name: "getContrastRatio", fn: getContrastRatio },
    { name: "getNearestPassingColor", fn: getNearestPassingColor },
    { name: "getWCAGContrastLevel", fn: getWCAGContrastLevel },
    { name: "meetsWCAGContrast", fn: meetsWCAGContrast },
];

describe("options-object array rejection", () => {
    it("throws TypeError when options is an array of any length", () => {
        fc.assert(
            fc.property(fc.array(fc.anything(), { maxLength: 8 }), (value) => {
                for (const { name, fn } of optionsFunctions) {
                    expect(() => fn(value as never)).toThrow(
                        new TypeError(
                            `${name}: expected "options" to be an object, but received an array of length ${String(value.length)}.`,
                        ),
                    );
                }
            }),
        );
    });

    it("throws TypeError when getRelativeLuminance receives an array", () => {
        fc.assert(
            fc.property(fc.array(fc.anything(), { maxLength: 8 }), (value) => {
                expect(() => getRelativeLuminance(value as never)).toThrow(
                    new TypeError(
                        `getRelativeLuminance: expected "color" to be a string or an RGB color, but received an array of length ${String(value.length)}.`,
                    ),
                );
            }),
        );
    });
});
