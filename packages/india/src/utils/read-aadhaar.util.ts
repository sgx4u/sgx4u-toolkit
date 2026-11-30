// Row-major Verhoeff tables. A string keeps the check to a few hundred
// bytes and avoids an index signature on every lookup.
const verhoeffMultiplication = [
    "0123456789",
    "1234067895",
    "2340178956",
    "3401289567",
    "4012395678",
    "5987604321",
    "6598710432",
    "7659821043",
    "8765932104",
    "9876543210",
].join("");

const verhoeffPermutation = [
    "0123456789",
    "1576283094",
    "5803796142",
    "8916043527",
    "9453126870",
    "4286573901",
    "2793806415",
    "7046913258",
].join("");

const aadhaarPattern = /^(?:\d{12}|\d{4} \d{4} \d{4}|\d{4}-\d{4}-\d{4})$/;

/**
 * Returns the 12 Aadhaar digits, or `undefined` when `value` is not a
 * Verhoeff-valid number whose first digit is 2 to 9.
 */
export function readAadhaar(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;

    const trimmed = value.trim();
    if (!aadhaarPattern.test(trimmed)) return undefined;

    const digits = trimmed.replaceAll(" ", "").replaceAll("-", "");
    // "0" and "1" are 48 and 49. A UIDAI number starts at "2".
    if (digits.charCodeAt(0) < 50) return undefined;
    if (!hasValidVerhoeffCheckDigit(digits)) return undefined;

    return digits;
}

/**
 * Verhoeff validation. The rightmost digit is position 0.
 */
function hasValidVerhoeffCheckDigit(digits: string): boolean {
    let checksum = 0;

    for (let index = 0; index < digits.length; index += 1) {
        const digit = digits.charCodeAt(digits.length - 1 - index) - 48;
        const permuted =
            verhoeffPermutation.charCodeAt((index % 8) * 10 + digit) - 48;
        checksum =
            verhoeffMultiplication.charCodeAt(checksum * 10 + permuted) - 48;
    }

    return checksum === 0;
}
