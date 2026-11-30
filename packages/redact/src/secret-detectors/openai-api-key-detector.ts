import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import { secretTerminator } from "../utils/secret-pattern.util.js";

// gitleaks rule `openai-api-key`: project, service-account, and admin keys,
// and the legacy `sk-` key, all with the `T3BlbkFJ` marker.
const openAIAPIKeyPattern = new RegExp(
    String.raw`\b(?:sk-(?:proj|svcacct|admin)-(?:[A-Za-z0-9_-]{74}|[A-Za-z0-9_-]{58})T3BlbkFJ(?:[A-Za-z0-9_-]{74}|[A-Za-z0-9_-]{58})\b|sk-[a-zA-Z0-9]{20}T3BlbkFJ[a-zA-Z0-9]{20})` +
        secretTerminator,
    "g",
);

/** Finds OpenAI API keys, using the gitleaks `openai-api-key` rule. */
export const openAIAPIKeyDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "OPENAI_API_KEY",
        pattern: openAIAPIKeyPattern,
        maximumLength: 167,
    });
