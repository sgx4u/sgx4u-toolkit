import { domainFromPunycode } from "../utils/encoding.util.js";

/**
 * Converts a punycode domain or label to Unicode.
 *
 * Labels that start with `xn--` are decoded. Other labels stay as they
 * are, in lowercase, including numeric labels such as `"3"`. A value
 * that is not a domain or label, or a label that cannot be decoded,
 * returns `undefined`. A non-string returns `undefined`. The input is
 * not changed.
 *
 * @param value - Only a domain string is converted.
 * @example
 * fromPunycode("xn--bcher-kva.example"); // "bücher.example"
 */
export function fromPunycode(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;

    return domainFromPunycode(value);
}
