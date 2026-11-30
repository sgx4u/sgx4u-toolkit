import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";

const NANPPattern =
    /(?<![\w+])(?<!\d[ .-])(?:\+?1[ .-]?)?(?:\([2-9]\d\d\)[ .-]?|[2-9]\d\d[ .-])[2-9]\d\d[ .-]\d{4}(?![ .-]?\d)(?!\w)/g;

/**
 * Finds formatted North American numbers (US, Canada, and the rest of the
 * NANP), such as `(202) 555-0143` and `+1 202-555-0143`.
 *
 * Area code and exchange follow the NANP `NXX` form and may not be an
 * `N11` service code. A bare run of ten digits is not matched; compact
 * `+12025550143` is found by `E164PhoneNumberDetector`.
 */
export const NANPPhoneNumberDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "PHONE_NUMBER",
        pattern: NANPPattern,
        maximumLength: 17,
        isValidMatch: isNANPNumber,
    });

function isNANPNumber(value: string): boolean {
    const digits = value.replace(/\D/g, "");
    const nationalNumber = digits.length === 11 ? digits.slice(1) : digits;
    return (
        !isServiceCode(nationalNumber.slice(0, 3)) &&
        !isServiceCode(nationalNumber.slice(3, 6))
    );
}

/** `N11` codes such as 411 and 911 are service codes, not area codes or exchanges. */
function isServiceCode(code: string): boolean {
    return code.endsWith("11");
}
