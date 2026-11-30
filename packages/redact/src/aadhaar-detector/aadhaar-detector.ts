import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { isAadhaar, maskAadhaar } from "@sgx4u/india";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import { maskWith } from "../utils/validated-mask.util.js";

// Twelve digits, written together or as 4-4-4 with one kind of separator.
const aadhaarPattern =
    /(?<!\d)(?<!\d[ -])[2-9]\d{3}(?: \d{4} \d{4}|-\d{4}-\d{4}|\d{8})(?![ -]?\d)/g;

/**
 * Finds Aadhaar numbers and confirms each with `isAadhaar` from
 * `@sgx4u/india` (Verhoeff check digit).
 *
 * `style: "mask"` gives the UIDAI form `XXXX XXXX 1234`.
 */
export const aadhaarDetector: RedactionDetectorType = createPatternDetector({
    entityType: "IN_AADHAAR",
    pattern: aadhaarPattern,
    maximumLength: 14,
    isValidMatch: isAadhaar,
    mask: maskWith(maskAadhaar),
});
