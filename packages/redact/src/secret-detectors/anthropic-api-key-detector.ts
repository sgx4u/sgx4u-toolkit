import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import { secretTerminator } from "../utils/secret-pattern.util.js";

// gitleaks rules `anthropic-api-key` and `anthropic-admin-api-key`.
const anthropicAPIKeyPattern = new RegExp(
    String.raw`\bsk-ant-(?:api03|admin01)-[a-zA-Z0-9_\-]{93}AA` +
        secretTerminator,
    "g",
);

/** Finds Anthropic API and admin keys, using the gitleaks `anthropic-api-key` and `anthropic-admin-api-key` rules. */
export const anthropicAPIKeyDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "ANTHROPIC_API_KEY",
        pattern: anthropicAPIKeyPattern,
        maximumLength: 110,
    });
