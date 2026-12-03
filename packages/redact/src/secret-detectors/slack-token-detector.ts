import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";

// Every gitleaks Slack token rule, in this order: `slack-bot-token`,
// `slack-legacy-bot-token`, `slack-user-token`, `slack-app-token`,
// `slack-config-access-token`, `slack-config-refresh-token`,
// `slack-legacy-token`, and `slack-legacy-workspace-token`. Open-ended
// parts are capped so a match has a known longest length, and the dot in
// `xoxe.` is literal. The first alternative that matches at a start wins,
// so the current bot form comes before the legacy one it overlaps.
const slackTokenPattern =
    /xoxb-[0-9]{10,13}-[0-9]{10,13}[a-zA-Z0-9-]{0,100}|xoxb-[0-9]{8,14}-[a-zA-Z0-9]{18,26}|xox[pe](?:-[0-9]{10,13}){3}-[a-zA-Z0-9-]{28,34}|xapp-\d-[A-Za-z0-9]{1,64}-\d{1,32}-[A-Za-z0-9]{1,128}|xoxe\.xox[bp]-\d-[A-Za-z0-9]{163,166}|xoxe-\d-[A-Za-z0-9]{146}|xox[os]-\d{1,20}-\d{1,20}-\d{1,20}-[a-fA-F\d]{1,128}|xox[ar]-(?:\d-)?[0-9a-zA-Z]{8,48}/g;

/**
 * Finds Slack bot (`xoxb-`), user (`xoxp-`, `xoxe-`), app-level (`xapp-`),
 * configuration (`xoxe.xoxb-`, `xoxe-1-`), and legacy (`xoxa-`, `xoxr-`,
 * `xoxo-`, `xoxs-`) tokens, using the gitleaks Slack token rules.
 */
export const slackTokenDetector: RedactionDetectorType = createPatternDetector({
    entityType: "SLACK_TOKEN",
    pattern: slackTokenPattern,
    maximumLength: 233,
});
