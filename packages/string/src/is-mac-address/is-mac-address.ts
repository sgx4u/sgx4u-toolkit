import { readEnum } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type {
    IsMACAddressOptionsType,
    MACAddressFormatType,
} from "./is-mac-address.type.js";

export type {
    IsMACAddressOptionsType,
    MACAddressFormatType,
} from "./is-mac-address.type.js";

const formats = ["any", "colon", "hyphen", "dot", "bare"] as const;

const formatExpression: Readonly<
    Record<Exclude<MACAddressFormatType, "any">, RegExp>
> = {
    colon: /^(?:[0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$/u,
    hyphen: /^(?:[0-9A-Fa-f]{2}-){5}[0-9A-Fa-f]{2}$/u,
    dot: /^(?:[0-9A-Fa-f]{4}\.){2}[0-9A-Fa-f]{4}$/u,
    bare: /^[0-9A-Fa-f]{12}$/u,
};

/**
 * Reports whether `value` is a 48-bit MAC address.
 *
 * Colon, hyphen, Cisco dot, and bare hexadecimal forms are separate
 * formats. `"any"` accepts each of them and rejects a mix of separators.
 * An EUI-64 address is rejected. A non-string returns `false`. The input
 * is not changed.
 *
 * @throws {@link TypeError} When `format` is present and is not a string.
 * @throws {@link RangeError} When `format` is not a known format.
 */
export function isMACAddress(value: unknown): boolean;
export function isMACAddress(options: IsMACAddressOptionsType): boolean;
export function isMACAddress(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            format: readEnum({
                name: "format",
                value: record.format,
                allowed: formats,
                fallback: "any",
                functionName: "isMACAddress",
            }),
        }),
    });
    if (resolved === undefined) return false;

    return matchesMACAddress({
        value: resolved.value,
        format: resolved.options.format,
    });
}

/** Whether `value` uses `format`. */
function matchesMACAddress({
    value,
    format,
}: {
    value: string;
    format: MACAddressFormatType;
}): boolean {
    if (format === "any") {
        return (
            formatExpression.colon.test(value) ||
            formatExpression.hyphen.test(value) ||
            formatExpression.dot.test(value) ||
            formatExpression.bare.test(value)
        );
    }

    return formatExpression[format].test(value);
}
