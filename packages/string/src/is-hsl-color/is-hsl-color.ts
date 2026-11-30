/**
 * Reports whether `value` is a CSS Color Level 4 `hsl()` or `hsla()` color.
 *
 * Channels may be comma-separated or space-separated. Alpha may be a
 * fourth comma-separated component or a slash component. The hue is a
 * number with an optional `deg`, `rad`, `grad`, or `turn` unit. Saturation
 * and lightness are percentages from 0% through 100%. Alpha is a number
 * from 0 through 1 or a percentage. The keyword `none` is not accepted.
 * Surrounding whitespace is ignored. A non-string returns `false`. The
 * input is not changed.
 *
 * @example
 * isHSLColor("hsl(120 100% 50% / 0.5)"); // true
 */
export function isHSLColor(value: unknown): boolean {
    if (typeof value !== "string") return false;

    const parts = readColorFunction({ value, names: ["hsl", "hsla"] });
    if (parts === undefined) return false;

    const [hue, saturation, lightness] = parts.channels;
    return (
        isHue(hue) &&
        isPercentage(saturation) &&
        isPercentage(lightness) &&
        (parts.alpha === undefined || isAlphaComponent(parts.alpha))
    );
}

/** The pieces inside a CSS color function. */
type ColorFunctionPartsType = {
    /** Hue, saturation, and lightness text. */
    channels: readonly [string, string, string];
    /** The alpha text, when the function included one. */
    alpha: string | undefined;
};

/**
 * Splits a CSS color function into channels and an optional alpha.
 *
 * @param names - Function names, compared without case.
 * @returns The parts, or `undefined` when the shape does not match.
 */
function readColorFunction({
    value,
    names,
}: {
    value: string;
    names: readonly string[];
}): ColorFunctionPartsType | undefined {
    const match = /^([A-Za-z]+)\((.*)\)$/u.exec(value.trim());
    if (match === null) return undefined;

    const name = (match[1] as string).toLowerCase();
    if (!names.includes(name)) return undefined;

    const body = (match[2] as string).trim();
    if (body.length === 0) return undefined;
    if (body.includes(",")) {
        if (body.includes("/")) return undefined;

        const pieces = body.split(",").map((piece) => piece.trim());
        if (
            (pieces.length !== 3 && pieces.length !== 4) ||
            pieces.some((piece) => piece.length === 0 || /\s/u.test(piece))
        ) {
            return undefined;
        }

        return {
            channels: [
                pieces[0] as string,
                pieces[1] as string,
                pieces[2] as string,
            ],
            alpha: pieces[3],
        };
    }

    const slashPieces = body.split("/");
    if (slashPieces.length > 2) return undefined;

    const channels = (slashPieces[0] as string)
        .trim()
        .split(/\s+/u)
        .filter((channel) => channel.length > 0);
    if (channels.length !== 3) return undefined;

    const threeChannels: ColorFunctionPartsType["channels"] = [
        channels[0] as string,
        channels[1] as string,
        channels[2] as string,
    ];
    if (slashPieces.length === 1) {
        return { channels: threeChannels, alpha: undefined };
    }

    const alpha = (slashPieces[1] as string).trim();
    if (alpha.length === 0 || /\s/u.test(alpha)) return undefined;

    return { channels: threeChannels, alpha };
}

/** Whether `hue` is a number with an optional angle unit. */
function isHue(hue: string): boolean {
    return /^[+-]?\d+(?:\.\d+)?(?:deg|rad|grad|turn)?$/iu.test(hue);
}

/** Whether `text` is a percentage from 0% through 100%. */
function isPercentage(text: string): boolean {
    if (!text.endsWith("%")) return false;

    const amount = readDecimal(text.slice(0, -1));
    return amount !== undefined && amount >= 0 && amount <= 100;
}

/** Whether `alpha` is a number from 0 through 1 or a percentage. */
function isAlphaComponent(alpha: string): boolean {
    if (alpha.endsWith("%")) {
        const amount = readDecimal(alpha.slice(0, -1));
        return amount !== undefined && amount >= 0 && amount <= 100;
    }

    const amount = readDecimal(alpha);
    return amount !== undefined && amount >= 0 && amount <= 1;
}

/**
 * Parses a plain decimal, with an optional sign and fraction.
 *
 * @param text - The number text, without a unit.
 * @returns The number, or `undefined` when the text is not a plain decimal.
 */
function readDecimal(text: string): number | undefined {
    if (!/^[+-]?\d+(?:\.\d+)?$/u.test(text)) return undefined;

    const amount = Number(text);
    return Number.isFinite(amount) ? amount : undefined;
}
