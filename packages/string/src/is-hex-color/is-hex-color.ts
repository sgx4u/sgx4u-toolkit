import { readBoolean } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { IsHexColorOptionsType } from "./is-hex-color.type.js";

export type { IsHexColorOptionsType } from "./is-hex-color.type.js";

/** Resolved hex-color options after defaults are applied. */
type HexColorCheckOptionsType = {
    /** Whether 3-digit and 4-digit forms are accepted. */
    allowShort: boolean;
    /** Whether 4-digit and 8-digit forms are accepted. */
    allowAlpha: boolean;
};

/**
 * Reports whether `value` is a hexadecimal color.
 *
 * The leading `#` is optional. The default forms are `#RGB`, `#RGBA`,
 * `#RRGGBB`, and `#RRGGBBAA`. Digits are case-insensitive. A non-string
 * returns `false`. The input is not changed.
 *
 * @throws {@link TypeError} When a flag is present and is not a boolean.
 */
export function isHexColor(value: unknown): boolean;
export function isHexColor(options: IsHexColorOptionsType): boolean;
export function isHexColor(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            allowShort: readBoolean({
                name: "allowShort",
                value: record.allowShort,
                fallback: true,
                functionName: "isHexColor",
            }),
            allowAlpha: readBoolean({
                name: "allowAlpha",
                value: record.allowAlpha,
                fallback: true,
                functionName: "isHexColor",
            }),
        }),
    });
    if (resolved === undefined) return false;

    return matchesHexColor({
        value: resolved.value,
        options: resolved.options,
    });
}

/**
 * Whether `value` is a hexadecimal color for `options`.
 *
 * @param options - Short and alpha flags.
 */
function matchesHexColor({
    value,
    options,
}: {
    value: string;
    options: HexColorCheckOptionsType;
}): boolean {
    const digits = value.startsWith("#") ? value.slice(1) : value;
    if (!/^[0-9A-Fa-f]+$/u.test(digits)) return false;

    const short = digits.length === 3 || digits.length === 4;
    const alpha = digits.length === 4 || digits.length === 8;
    if (short && !options.allowShort) return false;
    if (alpha && !options.allowAlpha) return false;

    return (
        digits.length === 3 ||
        digits.length === 4 ||
        digits.length === 6 ||
        digits.length === 8
    );
}
