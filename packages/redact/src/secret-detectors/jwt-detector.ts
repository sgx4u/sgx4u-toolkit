import { isJWT } from "@sgx4u/string";
import type { RedactionMatchType } from "../types/redaction-detector.type.js";
import type { PendingMatchDetectorType } from "../utils/pending-match.util.js";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import { secretEnd, secretStart } from "../utils/secret-pattern.util.js";

// gitleaks rule `jwt`, with each open-ended part capped so the longest
// match is 16 390 characters, and with the start and end of
// `secret-pattern.util.ts`. gitleaks also lets the payload and signature
// hold `/` and `\`, and pads the signature with `=`, but `isJWT` rejects
// all three, so such a match was dropped whole: a token followed by
// `/path`, `==`, or an escaped `\n` leaked. The parts here are base64url,
// so any other character ends the token.
const JwtPattern = new RegExp(
    secretStart +
        String.raw`ey[a-zA-Z0-9]{17,2048}\.ey[\w-]{17,12288}\.(?:[\w-]{10,2048})?` +
        secretEnd,
    "g",
);

const longestJwtLength = 16_390;
// The pending-start search keeps gitleaks' wider alphabet. It is a superset
// of the base64url parts, so it can hold back more text than needed, but
// never less.
const JwtCharacter = /[A-Za-z0-9/\\_.=-]/;
// Text that more characters could still turn into a JWT match: a token
// cut off anywhere, with the minimum lengths applied only to parts that
// are already followed by their dot. Sticky, and `$` is the end of text.
const JwtPrefixPattern = new RegExp(
    String.raw`ey[a-zA-Z0-9]{0,2048}$|ey[a-zA-Z0-9]{17,2048}\.(?:e|ey[a-zA-Z0-9\/\\_-]{0,12288}|ey[a-zA-Z0-9\/\\_-]{17,12288}\.[a-zA-Z0-9\/\\_-]{0,2048}={0,2})?$`,
    "y",
);
const alphanumericCharacter = /[a-zA-Z0-9]/;
const longestHeaderLength = 2050;
const shortestHeaderLength = 19;

const JwtPatternDetector = createPatternDetector({
    entityType: "JWT",
    pattern: JwtPattern,
    maximumLength: longestJwtLength,
    isValidMatch: isJWT,
});

/**
 * Finds JSON Web Tokens with the gitleaks `jwt` rule and confirms each with
 * `isJWT` from `@sgx4u/string`.
 *
 * The signature is not verified. Each part is base64url, so a `/`, `\`,
 * `=`, or any other character ends the token, and a part whose length
 * leaves 1 over a multiple of 4 fails `isJWT`.
 */
export const JwtDetector: PendingMatchDetectorType = {
    entityType: "JWT",
    find: (text): Iterable<RedactionMatchType> => JwtPatternDetector.find(text),
    findPendingStart: findJwtPendingStart,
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
function findJwtPendingStart(text: string): number {
    let runStart = text.length;
    const earliest = Math.max(0, text.length - longestJwtLength - 2);
    while (
        runStart > earliest &&
        JwtCharacter.test(text.charAt(runStart - 1))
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
            JwtPrefixPattern.lastIndex = tokenStart;
            if (JwtPrefixPattern.test(text)) return tokenStart;
        }

        stretchStart = stretchEnd + 1;
    }

    return text.endsWith("e") && runStart < text.length
        ? text.length - 1
        : text.length;
}
