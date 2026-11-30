import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";

// gitleaks rules `slack-bot-token`, `slack-user-token`, and
// `slack-app-token`. The open-ended tails of the bot and app rules are
// capped so a match has a known longest length.
const slackTokenPattern =
    /xoxb-[0-9]{10,13}-[0-9]{10,13}[a-zA-Z0-9-]{0,100}|xox[pe](?:-[0-9]{10,13}){3}-[a-zA-Z0-9-]{28,34}|xapp-\d-[A-Za-z0-9]{1,64}-\d{1,32}-[A-Za-z0-9]{1,128}/g;

/**
 * Finds Slack bot (`xoxb-`), user (`xoxp-`, `xoxe-`), and app-level
 * (`xapp-`) tokens, using the gitleaks Slack token rules.
 */
export const slackTokenDetector: RedactionDetectorType = createPatternDetector({
    entityType: "SLACK_TOKEN",
    pattern: slackTokenPattern,
    maximumLength: 233,
});
