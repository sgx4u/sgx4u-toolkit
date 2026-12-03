import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";

/**
 * Finds French numbers written in pairs, such as `01 99 00 12 34` and
 * `+33 6 39 98 12 34`.
 *
 * Follows the ARCEP national numbering plan: nine digits after the trunk
 * `0`, the first one 1 to 9.
 */
export const FrPhoneNumberDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "PHONE_NUMBER",
        pattern:
            /(?<![\w+])(?<!\d[ .-])(?:\+33[ .-]?(?:\(0\)[ .-]?)?|0)[1-9](?:[ .-]?\d\d){4}(?![ .-]?\d)(?!\w)/g,
        maximumLength: 21,
    });
