import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import {
    hasBalancedParentheses,
    readNationalSignificantNumber,
} from "../utils/national-number.util.js";

const GbPattern =
    /(?<![\w+(])(?<!\d[ -])(?:\+44[ -]?(?:\(0\)[ -]?)?|\(?0)[1-9](?:\)?[ -]?\d){8,9}(?![ -]?\d)(?!\w)/g;

/**
 * Finds UK numbers in national or `+44` form, such as `020 7946 0958` and
 * `+44 7700 900123`.
 *
 * Follows the Ofcom National Telephone Numbering Plan: ten digits after the
 * trunk `0`, starting 1, 2, 3, 5, 7, 8, or 9, or nine digits for some `01`
 * and `08` numbers.
 */
export const GbPhoneNumberDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "PHONE_NUMBER",
        pattern: GbPattern,
        maximumLength: 36,
        isValidMatch: isGbNumber,
    });

function isGbNumber(value: string): boolean {
    if (!hasBalancedParentheses(value)) return false;

    const nationalNumber = readNationalSignificantNumber({
        value,
        countryCode: "44",
    });
    const firstDigit = nationalNumber.charAt(0);
    if (nationalNumber.length === 10) return "1235789".includes(firstDigit);
    return nationalNumber.length === 9 && "18".includes(firstDigit);
}
