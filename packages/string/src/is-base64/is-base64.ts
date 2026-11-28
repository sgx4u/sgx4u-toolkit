import { readBoolean, readEnum } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type {
    Base64PaddingType,
    IsBase64OptionsType,
} from "./is-base64.type.js";

export type {
    Base64PaddingType,
    IsBase64OptionsType,
} from "./is-base64.type.js";

const paddingModes = ["required", "optional"] as const;

/**
 * Reports whether `value` is Base64 text.
 *
 * The standard alphabet is `A-Za-z0-9+/`. The URL-safe alphabet is
 * `A-Za-z0-9-_`. Whitespace is rejected. An empty string is accepted as
 * the encoding of empty bytes. A non-string returns `false`. The input
 * is not changed.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `padding` is not `"required"` or `"optional"`.
 */
export function isBase64(value: unknown): boolean;
export function isBase64(options: IsBase64OptionsType): boolean;
export function isBase64(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            urlSafe: readBoolean({
                name: "urlSafe",
                value: record.urlSafe,
                fallback: false,
            }),
            padding: readEnum({
                name: "padding",
                value: record.padding,
                allowed: paddingModes,
                fallback: "optional",
            }),
        }),
    });
    if (resolved === undefined) return false;

    return matchesBase64Text({
        value: resolved.value,
        urlSafe: resolved.options.urlSafe,
        padding: resolved.options.padding,
    });
}

/**
 * Whether `value` is Base64 for the selected alphabet and padding rule.
 *
 * @param urlSafe - When `true`, accept `-` and `_` instead of `+` and `/`.
 * @param padding - `"required"` or `"optional"`.
 */
export function matchesBase64Text({
    value,
    urlSafe,
    padding,
}: {
    value: string;
    urlSafe: boolean;
    padding: Base64PaddingType;
}): boolean {
    if (value.length === 0) return true;

    const alphabet = urlSafe ? "[A-Za-z0-9_-]" : "[A-Za-z0-9+/]";
    if (!new RegExp(`^${alphabet}*={0,2}$`, "u").test(value)) return false;

    const paddingIndex = value.indexOf("=");
    if (paddingIndex === -1) {
        if (value.length % 4 === 1) return false;

        return padding === "optional" || value.length % 4 === 0;
    }

    const paddingLength = value.length - paddingIndex;
    if (value.slice(paddingIndex) !== "=".repeat(paddingLength)) return false;
    if (value.length % 4 !== 0 || paddingLength > 2) return false;

    const remainder = paddingIndex % 4;
    const expectedPadding = remainder === 0 ? 0 : 4 - remainder;
    return paddingLength === expectedPadding;
}
