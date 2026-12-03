import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import { secretEnd, secretStart } from "../utils/secret-pattern.util.js";

// gitleaks rule `openai-api-key`: project, service-account, and admin keys,
// and the legacy `sk-` key, all with the `T3BlbkFJ` marker. gitleaks also
// puts `\b` after the project-key tail, which never holds after a final
// `-`, so one key in 64 was missed; `secretEnd` already ends the key.
const openAiApiKeyPattern = new RegExp(
    secretStart +
        String.raw`(?:sk-(?:proj|svcacct|admin)-(?:[A-Za-z0-9_-]{74}|[A-Za-z0-9_-]{58})T3BlbkFJ(?:[A-Za-z0-9_-]{74}|[A-Za-z0-9_-]{58})|sk-[a-zA-Z0-9]{20}T3BlbkFJ[a-zA-Z0-9]{20})` +
        secretEnd,
    "g",
);

/** Finds OpenAI API keys, using the gitleaks `openai-api-key` rule. */
export const openAiApiKeyDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "OPENAI_API_KEY",
        pattern: openAiApiKeyPattern,
        maximumLength: 167,
    });
