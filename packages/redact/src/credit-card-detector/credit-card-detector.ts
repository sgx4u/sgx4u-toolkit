import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { isCreditCard, maskCreditCard } from "@sgx4u/string";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import { maskWith } from "../utils/validated-mask.util.js";

// 13 to 19 digits with at most one space or hyphen between digits. The
// lookarounds reject a run that continues into more digits, so the digits
// of a longer number are never matched in part.
const creditCardPattern = /(?<!\d)(?<!\d[ -])\d(?:[ -]?\d){12,18}(?![ -]?\d)/g;

/**
 * Finds payment card numbers and confirms each with `isCreditCard` from
 * `@sgx4u/string` (Luhn check and issuer lengths).
 *
 * `style: "mask"` keeps the separators and the last four digits.
 */
export const creditCardDetector: RedactionDetectorType = createPatternDetector({
    entityType: "CREDIT_CARD",
    pattern: creditCardPattern,
    maximumLength: 37,
    isValidMatch: isCreditCard,
    mask: maskWith(maskCreditCard),
});
