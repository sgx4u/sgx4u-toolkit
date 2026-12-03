import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { isUPIID } from "@sgx4u/india";
import { createPatternDetector } from "../utils/pattern-detector.util.js";

// The handle has no dot, so `name@example.com` is an email, not a UPI ID.
const UpiIdPattern =
    /(?<![A-Za-z0-9._-])[A-Za-z0-9._-]{2,256}@[A-Za-z]{2,64}(?![A-Za-z0-9-]|\.[A-Za-z0-9])/g;

/**
 * Finds UPI IDs such as `name@okaxis` and confirms each with `isUPIID` from
 * `@sgx4u/india`.
 *
 * The shape is lenient, so any `name@word` without a dot in the handle
 * matches, for example `user@localhost`.
 */
export const UpiIdDetector: RedactionDetectorType = createPatternDetector({
    entityType: "IN_UPI_ID",
    pattern: UpiIdPattern,
    maximumLength: 321,
    isValidMatch: isUPIID,
});
