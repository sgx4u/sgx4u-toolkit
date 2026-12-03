import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import { secretEnd, secretStart } from "../utils/secret-pattern.util.js";

// gitleaks rule `stripe-access-token`: secret and restricted keys, with the
// start and end of `secret-pattern.util.ts`.
const stripeApiKeyPattern = new RegExp(
    secretStart +
        String.raw`(?:sk|rk)_(?:test|live|prod)_[a-zA-Z0-9]{10,99}` +
        secretEnd,
    "g",
);

/** Finds Stripe secret and restricted keys, using the gitleaks `stripe-access-token` rule. */
export const stripeApiKeyDetector: RedactionDetectorType =
    createPatternDetector({
        entityType: "STRIPE_API_KEY",
        pattern: stripeApiKeyPattern,
        maximumLength: 107,
    });
