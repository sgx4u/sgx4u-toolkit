import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import { secretEnd, secretStart } from "../utils/secret-pattern.util.js";

/** Finds Google API keys (`AIza...`), using the gitleaks `gcp-api-key` rule. */
export const googleAPIKeyDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "GOOGLE_API_KEY",
        pattern: new RegExp(
            secretStart + String.raw`AIza[\w-]{35}` + secretEnd,
            "g",
        ),
        maximumLength: 39,
    });
