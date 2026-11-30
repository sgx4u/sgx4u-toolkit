import { domainToPunycode } from "../utils/encoding.util.js";

/**
 * Converts a domain or label to ASCII punycode.
 *
 * International labels become `xn--` labels. Input is mapped with NFKC
 * and lowercased before encoding, so NFD and fullwidth labels follow the
 * usual Unicode mapping. ASCII labels, including numeric labels such as
 * `"3"`, stay in lowercase and are not parsed as IPv4. A label longer
 * than 63 ASCII characters after encoding, a domain longer than 253, or
 * a value that is not a domain or label, returns `undefined`. A
 * non-string returns `undefined`. The input is not changed.
 *
 * @param value - Only a domain string is converted.
 * @example
 * toPunycode("bücher.example"); // "xn--bcher-kva.example"
 */
export function toPunycode(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;

    return domainToPunycode(value);
}
