import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { isPAN, maskPAN } from "@sgx4u/india";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import { maskWith } from "../utils/validated-mask.util.js";

// Uppercase only. `isPAN` accepts lowercase, but in running text a
// lowercase word such as `hello1234w` is far more often not a PAN.
const PanPattern = /(?<![A-Za-z0-9])[A-Z]{5}\d{4}[A-Z](?![A-Za-z0-9])/g;

/**
 * Finds uppercase PANs and confirms each with `isPAN` from `@sgx4u/india`
 * (known holder type).
 *
 * `style: "mask"` keeps the last four characters.
 */
export const PanDetector: RedactionDetectorType = createPatternDetector({
    entityType: "IN_PAN",
    pattern: PanPattern,
    maximumLength: 10,
    isValidMatch: isPAN,
    mask: maskWith(maskPAN),
});
