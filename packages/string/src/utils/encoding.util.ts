const standardAlphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const urlAlphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

const punycodeBase = 36;
const punycodeTmin = 1;
const punycodeTmax = 26;
const punycodeSkew = 38;
const punycodeDamp = 700;
const punycodeInitialBias = 72;
const punycodeInitialN = 128;

/**
 * Encodes bytes as Base64.
 *
 * @param urlSafe - When `true`, use `-` and `_` and omit padding.
 */
export function encodeBase64Bytes({
    bytes,
    urlSafe,
}: {
    bytes: Uint8Array;
    urlSafe: boolean;
}): string {
    const alphabet = urlSafe ? urlAlphabet : standardAlphabet;
    let encoded = "";
    for (let index = 0; index < bytes.length; index += 3) {
        const first = bytes[index] as number;
        const second = bytes[index + 1];
        const third = bytes[index + 2];
        const packed = (first << 16) | ((second ?? 0) << 8) | (third ?? 0);
        encoded += alphabet[(packed >> 18) & 63];
        encoded += alphabet[(packed >> 12) & 63];
        if (second === undefined) {
            encoded += urlSafe ? "" : "==";
        } else if (third === undefined) {
            encoded += alphabet[(packed >> 6) & 63];
            encoded += urlSafe ? "" : "=";
        } else {
            encoded += alphabet[(packed >> 6) & 63];
            encoded += alphabet[packed & 63];
        }
    }

    return encoded;
}

export function decodeBase64Bytes({
    value,
    urlSafe,
}: {
    value: string;
    urlSafe: boolean;
}): Uint8Array | undefined {
    const alphabet = urlSafe ? urlAlphabet : standardAlphabet;
    if (urlSafe && /[+/=]/u.test(value)) return undefined;

    const cleaned = urlSafe ? value : stripTrailingEquals(value);
    if (/[^A-Za-z0-9+/_-]/u.test(cleaned)) return undefined;
    if (!urlSafe && /[_-]/u.test(cleaned)) return undefined;
    if ((urlSafe ? cleaned.length : value.length) % 4 === 1) return undefined;
    if (!urlSafe && value.includes("=")) {
        const expectedPadding = (4 - (cleaned.length % 4)) % 4;
        if (value.length - cleaned.length !== expectedPadding) return undefined;
    }

    const digits = Array.from(cleaned, (character) =>
        alphabet.indexOf(character),
    );
    const output: number[] = [];
    for (let index = 0; index < digits.length; index += 4) {
        const first = digits[index] as number;
        const second = digits[index + 1];
        const third = digits[index + 2];
        const fourth = digits[index + 3];
        // One digit left over is not a whole byte. Padded standard input such
        // as `A===` reaches this check because only its length was tested.
        if (second === undefined) return undefined;

        output.push((first << 2) | (second >> 4));
        if (third !== undefined) {
            output.push(((second & 15) << 4) | (third >> 2));
        }

        if (third !== undefined && fourth !== undefined) {
            output.push(((third & 3) << 6) | fourth);
        }
    }

    return Uint8Array.from(output);
}

/** Encodes `value` as lowercase hexadecimal UTF-8. */
export function encodeHexString(value: string): string {
    const bytes = new TextEncoder().encode(value);
    let encoded = "";
    for (const byte of bytes) {
        encoded += byte.toString(16).padStart(2, "0");
    }

    return encoded;
}

/**
 * Decodes lowercase or uppercase hexadecimal into UTF-8 text.
 *
 * @param value - Even-length hex text.
 * @returns The text, or `undefined` when the length is odd, a digit is not hex, or the bytes are not UTF-8.
 */
export function decodeHexString(value: string): string | undefined {
    if (value.length % 2 !== 0 || !/^[0-9A-Fa-f]*$/u.test(value)) {
        return undefined;
    }

    const bytes = new Uint8Array(value.length / 2);
    for (let index = 0; index < bytes.length; index += 1) {
        bytes[index] = Number.parseInt(
            value.slice(index * 2, index * 2 + 2),
            16,
        );
    }

    return decodeUtf8(bytes);
}

/** Encodes `value` as UTF-8 bytes. */
export function encodeUtf8(value: string): Uint8Array {
    return new TextEncoder().encode(value);
}

/**
 * Converts a domain or label to its ASCII punycode form.
 *
 * Each label is mapped, then encoded directly. An input that is not a
 * domain or label, or that is too long once encoded, returns `undefined`.
 */
export function domainToPunycode(value: string): string | undefined {
    const mapped = mapDomainInput(value);
    if (mapped.length === 0 || mapped.includes("..")) {
        return undefined;
    }

    const encoded: string[] = [];
    for (const label of mapped.split(".")) {
        if (!isDomainLabel(label)) return undefined;
        if (label.startsWith("xn--") && !isValidPunycodeLabel(label)) {
            return undefined;
        }

        encoded.push(encodeDomainLabel(label));
    }

    return isValidEncodedDomain(encoded) ? encoded.join(".") : undefined;
}

/**
 * Converts a punycode domain or label to Unicode.
 *
 * The input is mapped the same way as {@link domainToPunycode}. Labels
 * that start with `xn--` are decoded. Other labels are kept. An input
 * that is not a domain or label, or that is too long once encoded,
 * returns `undefined`.
 */
export function domainFromPunycode(value: string): string | undefined {
    const mapped = mapDomainInput(value);
    if (mapped.length === 0 || mapped.includes("..")) {
        return undefined;
    }

    const decoded: string[] = [];
    const encoded: string[] = [];
    for (const label of mapped.split(".")) {
        if (!isDomainLabel(label)) return undefined;
        if (label.startsWith("xn--")) {
            const unicode = decodePunycodeBody(label.slice(4));
            if (unicode === undefined || unicode.length === 0) {
                return undefined;
            }

            decoded.push(unicode);
            encoded.push(label);
        } else {
            decoded.push(label);
            encoded.push(encodeDomainLabel(label));
        }
    }

    return isValidEncodedDomain(encoded) ? decoded.join(".") : undefined;
}

/**
 * Decodes standard or URL-safe Base64 into bytes.
 *
 * Padding is optional. A bad alphabet, a bad padding length, or leftover
 * bits that are not zero returns `undefined`.
 *
 * @param value - The encoded text, without surrounding whitespace.
 * @param urlSafe - When `true`, accept `-` and `_` instead of `+` and `/`.
 */
/**
 * Drops `=` characters from the end of `value`.
 *
 * @param value - Encoded text.
 */
function stripTrailingEquals(value: string): string {
    let end = value.length;
    while (end > 0 && value[end - 1] === "=") {
        end -= 1;
    }

    return value.slice(0, end);
}

/**
 * Decodes UTF-8 bytes.
 *
 * @param bytes - Bytes to decode. A `Buffer` is a `Uint8Array`.
 * @returns The text, or `undefined` when `bytes` is not valid UTF-8.
 */
export function decodeUtf8(bytes: Uint8Array): string | undefined {
    try {
        return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
        return undefined;
    }
}

/**
 * Maps a domain the way UTS #46 does, as closely as a small helper can.
 *
 * NFKC plus English lowercasing composes NFD input and folds compatibility
 * characters such as fullwidth letters. It does not strip default-ignorable
 * characters or treat U+3002 as a dot; those inputs fail validation. It
 * also does not apply the Bidi Rule. `ß` and `ς` stay as themselves, which
 * matches the URL parser's non-transitional processing.
 */
function mapDomainInput(value: string): string {
    return value.normalize("NFKC").toLocaleLowerCase("en").normalize("NFKC");
}

/**
 * Whether one mapped label has the letters, marks, numbers, and hyphens
 * of a domain label.
 *
 * Numeric labels are allowed, so they are not treated as IPv4 the way a
 * URL hostname would be. Encoded length is checked separately.
 */
function isDomainLabel(label: string): boolean {
    return (
        label.length > 0 &&
        !label.startsWith("-") &&
        !label.endsWith("-") &&
        domainLabelExpression.test(label)
    );
}

/** Whether an `xn--` label decodes to at least one character. */
function isValidPunycodeLabel(label: string): boolean {
    const decoded = decodePunycodeBody(label.slice(4));

    return decoded !== undefined && decoded.length > 0;
}

/**
 * Lowercases one domain label and encodes it when it is not already ASCII.
 *
 * An `xn--` label is left as lowercase ASCII. The caller has already
 * rejected an invalid punycode body.
 */
function encodeDomainLabel(label: string): string {
    const lower = label.toLocaleLowerCase("en");
    if (lower.startsWith("xn--") || isBasicAscii(lower)) {
        return lower;
    }

    return `xn--${encodePunycodeBody(lower)}`;
}

/** Whether the ASCII labels stay within the DNS length limits. */
function isValidEncodedDomain(labels: readonly string[]): boolean {
    let total = labels.length - 1;
    if (total > maxAsciiDomainLength) {
        return false;
    }

    for (const label of labels) {
        if (label.length > maxAsciiLabelLength) {
            return false;
        }

        total += label.length;
        if (total > maxAsciiDomainLength) {
            return false;
        }
    }

    return true;
}

const domainLabelExpression =
    /^[\p{L}\p{N}](?:[\p{L}\p{N}\p{M}-]*[\p{L}\p{N}\p{M}])?$/u;

const maxAsciiLabelLength = 63;
const maxAsciiDomainLength = 253;

/**
 * Decodes one punycode label body, without the `xn--` prefix.
 *
 * @returns The Unicode label, or `undefined` when the body is not valid punycode.
 */
function decodePunycodeBody(value: string): string | undefined {
    const output: number[] = [];
    const delimiter = value.lastIndexOf("-");
    if (delimiter > 0) {
        for (let index = 0; index < delimiter; index += 1) {
            const code = value.charCodeAt(index);
            if (code > 127) return undefined;

            output.push(code);
        }
    }

    let index = delimiter < 0 ? 0 : delimiter + 1;
    let codePoint = punycodeInitialN;
    let bias = punycodeInitialBias;
    let insertion = 0;
    while (index < value.length) {
        const previousInsertion = insertion;
        let weight = 1;
        for (let base = punycodeBase; ; base += punycodeBase) {
            if (index >= value.length) return undefined;

            const digit = punycodeDigit(value.charAt(index));
            index += 1;
            if (digit === undefined) return undefined;

            insertion += digit * weight;
            const threshold =
                base <= bias
                    ? punycodeTmin
                    : base >= bias + punycodeTmax
                      ? punycodeTmax
                      : base - bias;
            if (digit < threshold) {
                break;
            }
            weight *= punycodeBase - threshold;
        }

        const length = output.length + 1;
        bias = adaptPunycodeBias({
            delta: insertion - previousInsertion,
            pointCount: length,
            firstTime: previousInsertion === 0,
        });
        codePoint += Math.floor(insertion / length);
        insertion %= length;
        if (codePoint > 0x10ffff) return undefined;

        output.splice(insertion, 0, codePoint);
        insertion += 1;
    }

    return String.fromCodePoint(...output);
}

/** Whether every character in `value` is a basic ASCII code point. */
function isBasicAscii(value: string): boolean {
    for (let index = 0; index < value.length; index += 1) {
        if (value.charCodeAt(index) > 127) {
            return false;
        }
    }

    return true;
}

/**
 * Encodes one Unicode label body, without the `xn--` prefix.
 *
 * Follows RFC 3492 and walks Unicode code points, not UTF-16 units, so a
 * supplementary character such as an emoji encodes as one point.
 */
function encodePunycodeBody(value: string): string {
    const input = Array.from(
        value,
        (character) => character.codePointAt(0) as number,
    );
    let output = "";
    for (const codePoint of input) {
        if (codePoint < punycodeInitialN) {
            output += String.fromCharCode(codePoint);
        }
    }

    const basicCount = output.length;
    let handledCount = basicCount;
    if (basicCount > 0) {
        output += "-";
    }

    let codePoint = punycodeInitialN;
    let delta = 0;
    let bias = punycodeInitialBias;
    while (handledCount < input.length) {
        let next = Number.POSITIVE_INFINITY;
        for (const current of input) {
            if (current >= codePoint && current < next) {
                next = current;
            }
        }

        delta += (next - codePoint) * (handledCount + 1);
        codePoint = next;
        for (const current of input) {
            if (current < codePoint) {
                delta += 1;
            }

            if (current === codePoint) {
                let remainder = delta;
                for (let base = punycodeBase; ; base += punycodeBase) {
                    const threshold =
                        base <= bias
                            ? punycodeTmin
                            : base >= bias + punycodeTmax
                              ? punycodeTmax
                              : base - bias;
                    if (remainder < threshold) {
                        output += punycodeCharacter(remainder);
                        break;
                    }

                    output += punycodeCharacter(
                        threshold +
                            ((remainder - threshold) %
                                (punycodeBase - threshold)),
                    );
                    remainder = Math.floor(
                        (remainder - threshold) / (punycodeBase - threshold),
                    );
                }

                bias = adaptPunycodeBias({
                    delta,
                    pointCount: handledCount + 1,
                    firstTime: handledCount === basicCount,
                });
                delta = 0;
                handledCount += 1;
            }
        }

        delta += 1;
        codePoint += 1;
    }

    return output;
}

/**
 * Decodes one punycode digit.
 *
 * @returns The digit from 0 through 35, or `undefined` when it is not a digit.
 */
function punycodeDigit(character: string): number | undefined {
    const code = character.charCodeAt(0);
    if (code >= 48 && code <= 57) return code - 22;
    if (code >= 97 && code <= 122) return code - 97;

    return undefined;
}

/**
 * Adapts the punycode bias the way RFC 3492 specifies.
 *
 * @param pointCount - The number of code points produced so far.
 * @param firstTime - Whether this is the first delta.
 */
function adaptPunycodeBias({
    delta,
    pointCount,
    firstTime,
}: {
    delta: number;
    pointCount: number;
    firstTime: boolean;
}): number {
    let current = firstTime ? Math.floor(delta / punycodeDamp) : delta >> 1;
    current += Math.floor(current / pointCount);
    let threshold = 0;
    while (
        current > Math.floor(((punycodeBase - punycodeTmin) * punycodeTmax) / 2)
    ) {
        current = Math.floor(current / (punycodeBase - punycodeTmin));
        threshold += punycodeBase;
    }

    return (
        threshold +
        Math.floor(
            ((punycodeBase - punycodeTmin + 1) * current) /
                (current + punycodeSkew),
        )
    );
}

/**
 * Encodes one punycode digit as `a`–`z` or `0`–`9`.
 *
 * @param digit - A value from 0 through 35.
 */
function punycodeCharacter(digit: number): string {
    return String.fromCharCode(digit + 22 + (digit < 26 ? 75 : 0));
}
