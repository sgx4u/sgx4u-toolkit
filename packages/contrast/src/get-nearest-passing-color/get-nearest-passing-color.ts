import type { GetNearestPassingColorArgumentsType } from "./get-nearest-passing-color.type.js";
import {
    oklchFromSrgb,
    srgbFromOklch,
    type OklchColor,
} from "./convert-oklch.js";
import type { RGBColor } from "../parse-color/parse-color.type.js";
import {
    contrastRatio,
    compositeForeground,
} from "../utils/contrast-ratio.util.js";
import { describeReceived } from "../utils/describe-received.util.js";
import { readColorPair } from "../utils/read-color.util.js";
import {
    readContrastLevel,
    readContrastUsage,
} from "../utils/read-wcag-options.util.js";
import { wcagContrastThreshold } from "../utils/wcag-contrast-threshold.util.js";

const lightnessSearchStepCount = 24;

type PassingCandidate = {
    hex: string;
    lightnessDelta: number;
};

/**
 * Returns the nearest sRGB color whose contrast against the background meets the WCAG threshold.
 */
export function getNearestPassingColor(
    options: GetNearestPassingColorArgumentsType,
): string | undefined {
    if (typeof options !== "object" || options === null) {
        throw new TypeError(
            `getNearestPassingColor requires an object. Received ${describeReceived(options)}.`,
        );
    }

    const level = readContrastLevel(options.level, "getNearestPassingColor");
    const usage = readContrastUsage(options.usage, "getNearestPassingColor");
    const colors = readColorPair(options, "getNearestPassingColor");
    if (colors === undefined) return undefined;

    const threshold = wcagContrastThreshold(level, usage);
    if ((colors.background.alpha ?? 1) < 1) return undefined;

    const visibleForeground = compositeForeground(
        colors.foreground,
        colors.background,
    );
    const normalizedForeground = roundToOpaqueSrgb(visibleForeground);
    if (meetsThreshold(normalizedForeground, colors.background, threshold)) {
        return formatHexColor(normalizedForeground);
    }

    const origin = oklchFromSrgb(visibleForeground);
    const towardBlack = searchLightness({
        origin,
        targetLightness: 0,
        background: colors.background,
        threshold,
    });
    const towardWhite = searchLightness({
        origin,
        targetLightness: 1,
        background: colors.background,
        threshold,
    });

    return chooseNearerCandidate(towardBlack, towardWhite);
}

function searchLightness({
    origin,
    targetLightness,
    background,
    threshold,
}: {
    origin: OklchColor;
    targetLightness: number;
    background: RGBColor;
    threshold: number;
}): PassingCandidate | undefined {
    const endpoint = srgbFromOklch({ ...origin, lightness: targetLightness });
    if (!meetsThreshold(endpoint, background, threshold)) return undefined;

    let low = 0;
    let high = 1;
    let passingHex = formatHexColor(endpoint);
    let passingFraction = 1;

    for (let step = 0; step < lightnessSearchStepCount; step += 1) {
        const fraction = (low + high) / 2;
        const lightness =
            origin.lightness + fraction * (targetLightness - origin.lightness);
        const candidate = srgbFromOklch({ ...origin, lightness });
        if (meetsThreshold(candidate, background, threshold)) {
            passingHex = formatHexColor(candidate);
            passingFraction = fraction;
            high = fraction;
        } else {
            low = fraction;
        }
    }

    return {
        hex: passingHex,
        lightnessDelta:
            passingFraction * Math.abs(targetLightness - origin.lightness),
    };
}

function meetsThreshold(
    foreground: RGBColor,
    background: RGBColor,
    threshold: number,
): boolean {
    const ratio = contrastRatio(foreground, background);
    return ratio !== undefined && ratio >= threshold;
}

function chooseNearerCandidate(
    towardBlack: PassingCandidate | undefined,
    towardWhite: PassingCandidate | undefined,
): string | undefined {
    if (towardBlack === undefined) return towardWhite?.hex;
    if (towardWhite === undefined) return towardBlack.hex;
    if (towardWhite.lightnessDelta < towardBlack.lightnessDelta) {
        return towardWhite.hex;
    }
    if (towardBlack.lightnessDelta < towardWhite.lightnessDelta) {
        return towardBlack.hex;
    }

    return towardWhite.hex;
}

/** Lowercase `#rrggbb` for an 8-bit sRGB color. */
function formatHexColor(color: RGBColor): string {
    return `#${[color.red, color.green, color.blue]
        .map((channel) => channel.toString(16).padStart(2, "0"))
        .join("")}`;
}

function roundToOpaqueSrgb(color: RGBColor): RGBColor {
    return {
        red: clampByte(Math.round(color.red)),
        green: clampByte(Math.round(color.green)),
        blue: clampByte(Math.round(color.blue)),
        alpha: 1,
    };
}

function clampByte(value: number): number {
    if (value < 0) return 0;
    if (value > 255) return 255;
    return value;
}
