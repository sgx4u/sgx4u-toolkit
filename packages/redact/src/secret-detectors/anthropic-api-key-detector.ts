import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import { secretEnd, secretStart } from "../utils/secret-pattern.util.js";

// gitleaks rules `anthropic-api-key` and `anthropic-admin-api-key`, with
// the start and end of `secret-pattern.util.ts`.
const anthropicAPIKeyPattern = new RegExp(
    secretStart +
        String.raw`sk-ant-(?:api03|admin01)-[a-zA-Z0-9_\-]{93}AA` +
        secretEnd,
    "g",
);

/** Finds Anthropic API and admin keys, using the gitleaks `anthropic-api-key` and `anthropic-admin-api-key` rules. */
export const anthropicAPIKeyDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "ANTHROPIC_API_KEY",
        pattern: anthropicAPIKeyPattern,
        maximumLength: 110,
    });
