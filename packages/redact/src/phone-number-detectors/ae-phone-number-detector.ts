import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";

/**
 * Finds United Arab Emirates numbers in national or `+971` form, such as
 * `050 123 4567` and `+971 4 123 4567`.
 *
 * Follows the TDRA numbering plan: mobile `5X` with seven more digits, or a
 * landline area code 2, 3, 4, 6, 7, or 9 with seven more digits.
 */
export const AEPhoneNumberDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "PHONE_NUMBER",
        pattern:
            /(?<![\w+])(?<!\d[ -])(?:\+971[ -]?(?:\(0\)[ -]?)?|0)(?:5[024568]|[2-46-79])(?:[ -]?\d){7}(?![ -]?\d)(?!\w)/g,
        maximumLength: 25,
    });
