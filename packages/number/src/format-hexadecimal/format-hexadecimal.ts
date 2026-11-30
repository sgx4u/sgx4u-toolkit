import type { FormatHexadecimalArgumentsType } from "./format-hexadecimal.type.js";
import { toBase } from "../to-base/to-base.js";

/**
 * Formats an integer as hexadecimal. `prefix` defaults to `true` and `uppercase` defaults to `false`.
 */
export function formatHexadecimal(
    formatHexadecimalArguments: FormatHexadecimalArgumentsType,
): string | undefined {
    const digits = toBase({
        value: formatHexadecimalArguments.value,
        base: 16,
        prefix: formatHexadecimalArguments.prefix ?? true,
        minimumDigits: formatHexadecimalArguments.minimumDigits ?? 1,
    });
    if (digits === undefined || formatHexadecimalArguments.uppercase !== true)
        return digits;

    const negative = digits.startsWith("-");
    const body = negative ? digits.slice(1) : digits;
    const prefix = body.startsWith("0x") ? "0x" : "";
    const rest = body.slice(prefix.length);
    return `${negative ? "-" : ""}${prefix}${rest.toUpperCase()}`;
}
