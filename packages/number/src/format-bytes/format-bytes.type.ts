import type { ByteStandardType } from "../types/byte-standard.type.js";

/** Arguments for `formatBytes`. */
export type FormatBytesArgumentsType = {
    /**
     * The byte count, or the bit count when `bits` is true.
     */
    value: number;
    /**
     * Locale or locale list passed to `Intl`.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: string | readonly string[];
    /**
     * `"SI"` steps by 1000. `"IEC"` steps by 1024.
     *
     * @defaultValue `"SI"`
     */
    standard?: ByteStandardType;
    /**
     * Whether `value` counts bits instead of bytes.
     *
     * @defaultValue `false`
     */
    bits?: boolean;
    /**
     * Whether a positive value keeps a plus sign.
     *
     * @defaultValue `false`
     */
    signed?: boolean;
    /**
     * Maximum number of digits after the decimal point.
     *
     * @defaultValue `2`
     */
    maximumFractionDigits?: number;
};
