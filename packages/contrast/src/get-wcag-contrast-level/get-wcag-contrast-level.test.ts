import { describe, expect, it } from "vitest";
import { getWCAGContrastLevel } from "../index.js";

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
        expect(() =>
            getWCAGContrastLevel({
                foreground: "black",
                background: "white",
                usage: "body" as never,
            }),
        ).toThrow(
            /getWCAGContrastLevel usage must be "normal-text", "large-text", or "non-text"\. Received "body"\./,
        );
    });
});
