import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import { secretStart } from "../utils/secret-pattern.util.js";
import { measureShannonEntropy } from "../utils/shannon-entropy.util.js";

// gitleaks rule `aws-access-token`, without its undocumented `A3T?` prefix:
// AKIA (long-term key), ASIA (temporary STS key), ABIA (STS service bearer
// token), and ACCA (context-specific credential), then 16 base-32
// characters, 20 in all.
// The start also allows an escaped newline, as in `secret-pattern.util.ts`.
const AwsAccessKeyIdPattern = new RegExp(
    secretStart + String.raw`(?:AKIA|ASIA|ABIA|ACCA)[A-Z2-7]{16}\b`,
    "g",
);
// gitleaks' threshold. Over 200 000 random IDs, 0.02 % scored below it,
// while repeated or alternating lookalikes such as `AKIAAAAA...` score
// under 2.4.
const minimumEntropy = 3;

/**
 * Finds AWS access key IDs, using the gitleaks `aws-access-token` rule.
 *
 * An ID needs an AKIA, ASIA, ABIA, or ACCA prefix, 16 base-32 characters,
 * and a Shannon entropy of at least 3 bits per character, as in gitleaks.
 * IDs containing `EXAMPLE`, such as AWS's documented example ID, are
 * skipped.
 */
export const AwsAccessKeyIdDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "AWS_ACCESS_KEY_ID",
        pattern: AwsAccessKeyIdPattern,
        maximumLength: 20,
        isValidMatch: isLikelyAwsAccessKeyId,
    });

function isLikelyAwsAccessKeyId(value: string): boolean {
    return (
        !value.includes("EXAMPLE") &&
        measureShannonEntropy(value) >= minimumEntropy
    );
}
