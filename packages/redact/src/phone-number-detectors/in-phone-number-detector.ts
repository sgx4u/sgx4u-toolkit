import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { isIndianMobileNumber } from "@sgx4u/india";
import { createPatternDetector } from "../utils/pattern-detector.util.js";

/**
 * Finds Indian mobile numbers and confirms each with `isIndianMobileNumber`
 * from `@sgx4u/india`.
 *
 * Ten digits starting 6 to 9, with an optional `+91` or trunk `0`, written
 * together or as 5-5, as in `+91 98765 43210` and `098765-43210`.
 */
export const INPhoneNumberDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "PHONE_NUMBER",
        pattern:
            /(?<![\w+])(?<!\d[ -])(?:\+91[ -]?|0)?[6-9]\d{4}[ -]?\d{5}(?![ -]?\d)(?!\w)/g,
        maximumLength: 15,
        isValidMatch: isIndianMobileNumber,
    });
