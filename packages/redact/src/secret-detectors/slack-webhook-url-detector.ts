import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";

/**
 * Finds Slack incoming webhook, workflow, and trigger URLs, using the
 * gitleaks `slack-webhook-url` rule.
 *
 * The dots in `hooks.slack.com` are literal here; gitleaks lets them match
 * any character. A URL may also start right after an escaped `\n`, `\r`,
 * or `\t`, as in a JSON string.
 */
export const slackWebhookUrlDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "SLACK_WEBHOOK_URL",
        pattern:
            /(?:(?<=\\[nrt])|(?<![\w/.-]))(?:https?:\/\/)?hooks\.slack\.com\/(?:services|workflows|triggers)\/[A-Za-z0-9+/]{43,56}/g,
        maximumLength: 90,
    });
