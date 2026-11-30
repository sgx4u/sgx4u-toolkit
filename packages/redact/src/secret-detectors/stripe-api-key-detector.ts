import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import { secretTerminator } from "../utils/secret-pattern.util.js";

// gitleaks rule `stripe-access-token`: secret and restricted keys.
const stripeAPIKeyPattern = new RegExp(
    String.raw`\b(?:sk|rk)_(?:test|live|prod)_[a-zA-Z0-9]{10,99}` +
        secretTerminator,
    "g",
);

/** Finds Stripe secret and restricted keys, using the gitleaks `stripe-access-token` rule. */
export const stripeAPIKeyDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "STRIPE_API_KEY",
        pattern: stripeAPIKeyPattern,
        maximumLength: 107,
    });
