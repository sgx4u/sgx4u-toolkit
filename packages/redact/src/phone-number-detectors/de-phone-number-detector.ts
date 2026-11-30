import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import {
    hasBalancedParentheses,
    readNationalSignificantNumber,
} from "../utils/national-number.util.js";

const DEPattern =
    /(?<![\w+(])(?<!\d[ /-])(?:\+49[ -]?(?:\(0\)[ -]?)?|\(?0)[1-9](?:\)?[ /-]?\d){6,10}(?![ /-]?\d)(?!\w)/g;

/**
 * Finds German numbers in national or `+49` form, such as `030 23125000`
 * and `+49 152 28817386`.
 *
 * Follows the Bundesnetzagentur numbering plan: seven to eleven digits after
 * the trunk `0`, and ten or eleven for mobile numbers starting 15, 16, or 17.
 */
export const DEPhoneNumberDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "PHONE_NUMBER",
        pattern: DEPattern,
        maximumLength: 39,
        isValidMatch: isDENumber,
    });

function isDENumber(value: string): boolean {
    if (!hasBalancedParentheses(value)) return false;

    const nationalNumber = readNationalSignificantNumber({
        value,
        countryCode: "49",
    });
    const length = nationalNumber.length;
    if (/^1[5-7]/.test(nationalNumber)) return length === 10 || length === 11;
    return length >= 7 && length <= 11;
}
