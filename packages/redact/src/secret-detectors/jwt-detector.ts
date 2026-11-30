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
// Text that more characters could still turn into a JWT match: a token
// cut off anywhere, with the minimum lengths applied only to parts that
// are already followed by their dot. Sticky, and `$` is the end of text.
const JWTPrefixPattern = new RegExp(
    String.raw`ey[a-zA-Z0-9]{0,2048}$|ey[a-zA-Z0-9]{17,2048}\.(?:e|ey[a-zA-Z0-9\/\\_-]{0,12288}|ey[a-zA-Z0-9\/\\_-]{17,12288}\.[a-zA-Z0-9\/\\_-]{0,2048}={0,2})?$`,
    "y",
);
const alphanumericCharacter = /[a-zA-Z0-9]/;
const longestHeaderLength = 2050;
const shortestHeaderLength = 19;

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
 * the last run of JWT characters can still grow. In that run, a pending
 * token starts at an `ey` whose rest is still the start of a token, or at
 * a final `e`. Anything that starts more than the longest token before
 * the end is already complete.
 *
 * The header is letters and digits only, so the starts worth checking are
 * one per alphanumeric stretch: the earliest `ey` close enough to the
 * stretch's end. Later ones in the same stretch share its rest and only
 * have a shorter header, so they cannot pass where it failed.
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

    // `ey` positions only move forward, so the search for them is shared
    // by every stretch and stays linear.
    let tokenStart = text.indexOf("ey", runStart);
    let stretchStart = runStart;
    while (tokenStart !== -1 && stretchStart < text.length) {
        let stretchEnd = stretchStart;
        while (alphanumericCharacter.test(text.charAt(stretchEnd))) {
            stretchEnd += 1;
        }

        const searchFrom = Math.max(
            stretchStart,
            stretchEnd - longestHeaderLength,
        );
        if (tokenStart < searchFrom) {
            tokenStart = text.indexOf("ey", searchFrom);
        }
        const isInStretch = tokenStart !== -1 && tokenStart + 2 <= stretchEnd;
        const isHeaderLongEnough =
            text.charAt(stretchEnd) !== "." ||
            stretchEnd - tokenStart >= shortestHeaderLength;
        if (isInStretch && isHeaderLongEnough) {
            JWTPrefixPattern.lastIndex = tokenStart;
            if (JWTPrefixPattern.test(text)) return tokenStart;
        }

        stretchStart = stretchEnd + 1;
    }

    return text.endsWith("e") && runStart < text.length
        ? text.length - 1
        : text.length;
}
