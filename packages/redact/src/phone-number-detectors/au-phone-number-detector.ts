import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { hasBalancedParentheses } from "../utils/national-number.util.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";

/**
 * Finds Australian numbers in national or `+61` form, such as
 * `(02) 5550 1234` and `0491 570 156`.
 *
 * Follows the ACMA Telecommunications Numbering Plan: nine digits after the
 * trunk `0`, starting 2, 3, 7, or 8 for landlines and 4 for mobiles.
 */
export const AuPhoneNumberDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "PHONE_NUMBER",
        pattern:
            /(?<![\w+(])(?<!\d[ -])(?:\+61[ -]?(?:\(0\)[ -]?)?|\(?0)[2-478](?:\)?[ -]?\d){8}(?![ -]?\d)(?!\w)/g,
        maximumLength: 33,
        isValidMatch: hasBalancedParentheses,
    });
