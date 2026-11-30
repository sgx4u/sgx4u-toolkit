import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { isE164 } from "@sgx4u/string";
import { createPatternDetector } from "../utils/pattern-detector.util.js";

/**
 * Finds compact international numbers such as `+442079460958` and confirms
 * each with `isE164` from `@sgx4u/string`.
 *
 * The leading `+` is required in text, so a bare run of digits is not taken
 * for a phone number.
 */
export const E164PhoneNumberDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "PHONE_NUMBER",
        pattern: /(?<![\w+])\+[1-9]\d{7,14}(?![\w+])/g,
        maximumLength: 16,
        isValidMatch: isE164,
    });
