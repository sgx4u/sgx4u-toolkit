import { domainToPunycode } from "../utils/encoding.util.js";

/**
 * Converts a domain or label to ASCII punycode.
 *
 * International labels become `xn--` labels. ASCII labels, including
 * numeric labels such as `"3"`, are returned in lowercase. A value that
 * is not a domain or label returns `undefined`. A non-string returns
 * `undefined`. The input is not changed.
 *
 * @param value - Only a domain string is converted.
 * @example
 * toPunycode("bücher.example"); // "xn--bcher-kva.example"
 */
export function toPunycode(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;

    return domainToPunycode(value);
}
