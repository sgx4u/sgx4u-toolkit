import type { RGBColor } from "../parse-color/parse-color.type.js";
import { parseColor } from "../parse-color/parse-color.js";
import { describeReceived } from "./describe-received.util.js";

/**
 * Reads a CSS color string or an RGB color object.
 *
 * A string that is not a supported color returns `undefined`. A value of
 * the wrong type throws. The argument is not modified. A missing `alpha`
 * is treated as 1. Channels outside 0 to 255, or an alpha outside 0 to 1,
 * return `undefined`.
 */
export function readColorArgument({
    value,
    argumentName,
    functionName,
}: {
    value: unknown;
    argumentName: string;
    functionName: string;
}): RGBColor | undefined {
    if (typeof value === "string") return parseColor(value);

    if (typeof value !== "object" || value === null) {
        throw new TypeError(
            `${functionName} ${argumentName} must be a string or an RGB color. Received ${describeReceived(value)}.`,
        );
    }

    const record = value as Record<string, unknown>;
    if (
        typeof record.red !== "number" ||
        typeof record.green !== "number" ||
        typeof record.blue !== "number"
    ) {
        throw new TypeError(
            `${functionName} ${argumentName} red, green, and blue must be numbers. Received ${describeReceived(value)}.`,
        );
    }

    if (record.alpha !== undefined && typeof record.alpha !== "number") {
        throw new TypeError(
            `${functionName} ${argumentName} alpha must be a number. Received ${describeReceived(record.alpha)}.`,
        );
    }

    const alpha = typeof record.alpha === "number" ? record.alpha : 1;
    if (
        !isSrgbChannel(record.red) ||
        !isSrgbChannel(record.green) ||
        !isSrgbChannel(record.blue) ||
        !isAlpha(alpha)
    ) {
        return undefined;
    }

    return {
        red: record.red,
        green: record.green,
        blue: record.blue,
        alpha,
    };
}

/**
 * Reads the foreground and background of a contrast call.
 *
 * Both colors are type-checked even when one string is not a color. The
 * argument object is not modified.
 */
export function readColorPair(
    value: unknown,
    functionName: string,
): { foreground: RGBColor; background: RGBColor } | undefined {
    if (typeof value !== "object" || value === null) {
        throw new TypeError(
            `${functionName} requires an object. Received ${describeReceived(value)}.`,
        );
    }

    const record = value as Record<string, unknown>;
    const foreground = readColorArgument({
        value: record.foreground,
        argumentName: "foreground",
        functionName,
    });
    const background = readColorArgument({
        value: record.background,
        argumentName: "background",
        functionName,
    });
    if (foreground === undefined || background === undefined) return undefined;

    return { foreground, background };
}

function isSrgbChannel(value: number): boolean {
    return Number.isFinite(value) && value >= 0 && value <= 255;
}

function isAlpha(value: number): boolean {
    return Number.isFinite(value) && value >= 0 && value <= 1;
}
