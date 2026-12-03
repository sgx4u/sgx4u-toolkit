import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";

/**
 * Finds Singapore numbers with `+65`, or written 4-4, such as
 * `+65 6123 4567` and `9123 4567`.
 *
 * Follows the IMDA National Numbering Plan: eight digits starting 3, 6, 8,
 * or 9, with no trunk prefix. A bare run of eight digits is not matched.
 */
export const SgPhoneNumberDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "PHONE_NUMBER",
        pattern:
            /(?<![\w+])(?<!\d[ -])(?:\+65[ -]?[3689]\d{3}[ -]?\d{4}|[3689]\d{3}[ -]\d{4})(?![ -]?\d)(?!\w)/g,
        maximumLength: 13,
    });
