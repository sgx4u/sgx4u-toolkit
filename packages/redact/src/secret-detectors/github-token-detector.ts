import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";

/**
 * Finds GitHub tokens: personal access, OAuth, app user and server tokens
 * (`ghp_`, `gho_`, `ghu_`, `ghs_`), and fine-grained `github_pat_` tokens.
 *
 * Uses the gitleaks `github-pat`, `github-oauth`, `github-app-token`, and
 * `github-fine-grained-pat` rules, which have no word boundary.
 */
export const GitHubTokenDetector: RedactionDetectorType = createPatternDetector(
    {
        entityType: "GITHUB_TOKEN",
        pattern: /(?:gh[pous]_[0-9a-zA-Z]{36}|github_pat_\w{82})/g,
        maximumLength: 93,
    },
);
