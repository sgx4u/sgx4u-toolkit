import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";

/**
 * Finds AWS access key IDs, using the gitleaks `aws-access-token` rule.
 *
 * gitleaks also requires a minimum entropy; this detector does not, so a
 * low-entropy ID with the right prefix is redacted too.
 */
export const AWSAccessKeyIDDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "AWS_ACCESS_KEY_ID",
        pattern: /\b(?:A3T[A-Z0-9]|AKIA|ASIA|ABIA|ACCA)[A-Z2-7]{16}\b/g,
        maximumLength: 20,
    });
