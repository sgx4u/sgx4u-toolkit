import { isJWT } from "@sgx4u/string";
import type { RedactionMatchType } from "../types/redaction-detector.type.js";
import type { PendingMatchDetectorType } from "../utils/pending-match.util.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import { secretTerminator } from "../utils/secret-pattern.util.js";

// gitleaks rule `jwt`, with each open-ended part capped so the longest
// match is 16 392 characters.
const JWTPattern = new RegExp(
    String.raw`\bey[a-zA-Z0-9]{17,2048}\.ey[a-zA-Z0-9\/\\_-]{17,12288}\.(?:[a-zA-Z0-9\/\\_-]{10,2048}={0,2})?` +
        secretTerminator,
    "g",
);
const longestJWTLength = 16_392;
const JWTCharacter = /[A-Za-z0-9/\\_.=-]/;

const JWTPatternDetector = createPatternDetector({
    entityType: "JWT",
    pattern: JWTPattern,
    maximumLength: longestJWTLength,
    isValidMatch: isJWT,
});

/**
 * Finds JSON Web Tokens with the gitleaks `jwt` rule and confirms each with
 * `isJWT` from `@sgx4u/string`.
 *
 * The signature is not verified. A token with a `/`, `\`, or `=` in it
 * matches the rule but fails `isJWT`, so it is not redacted.
 */
export const JWTDetector: PendingMatchDetectorType = {
    entityType: "JWT",
    find: (text): Iterable<RedactionMatchType> => JWTPatternDetector.find(text),
    findPendingStart: findJWTPendingStart,
};

/**
 * A token never contains a character outside the JWT alphabet, so only
 * the last run of JWT characters can still grow. Anything that starts more
 * than the longest token before the end is already complete.
 */
function findJWTPendingStart(text: string): number {
    let runStart = text.length;
    const earliest = Math.max(0, text.length - longestJWTLength - 2);
    while (
        runStart > earliest &&
        JWTCharacter.test(text.charAt(runStart - 1))
    ) {
        runStart -= 1;
    }
    return runStart;
}
