import { readBoolean } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { IsNumericStringOptionsType } from "./is-numeric-string.type.js";

/**
 * Reports whether `value` is an ASCII number.
 *
 * Digits are required. `allowSign` accepts one leading `+` or `-`.
 * `allowDecimal` accepts one dot with digits on both sides. An empty
 * string returns `false`. The input is not changed.
 *
 * @throws {@link TypeError} When a flag is present and is not a boolean.
 */
export function isNumericString(value: unknown): boolean;
export function isNumericString(options: IsNumericStringOptionsType): boolean;
export function isNumericString(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            allowSign: readBoolean({
                name: "allowSign",
                value: record.allowSign,
                fallback: false,
                functionName: "isNumericString",
            }),
            allowDecimal: readBoolean({
                name: "allowDecimal",
                value: record.allowDecimal,
                fallback: false,
                functionName: "isNumericString",
            }),
        }),
    });
    if (resolved === undefined || resolved.value.length === 0) return false;

    const sign = resolved.options.allowSign ? "[+-]?" : "";
    const fraction = resolved.options.allowDecimal ? "(?:\\.\\d+)?" : "";
    return new RegExp(`^${sign}\\d+${fraction}$`, "u").test(resolved.value);
}
