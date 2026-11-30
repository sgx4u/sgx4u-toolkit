import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { isEmail, maskEmail } from "@sgx4u/string";
import { createPatternDetector } from "../utils/pattern-detector.util.js";
import { maskWith } from "../utils/validated-mask.util.js";

// ASCII atoms of RFC 5322, then dotted domain labels. The lookaheads cap
// the local part at 64 characters and the domain at 253, so no candidate,
// and no character a candidate depends on, lies more than 320 characters
// past its start. The lookbehind stops a start inside a longer local part.
const emailPattern =
    /(?<![A-Za-z0-9!#$%&'*+/=?^_`{|}~.-])(?=[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]{1,64}@)[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?=[A-Za-z0-9.-]{1,253}(?![A-Za-z0-9.-]))[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+(?![A-Za-z0-9-]|\.[A-Za-z0-9])/g;

/**
 * Finds email addresses and confirms each with `isEmail` from `@sgx4u/string`.
 *
 * The local part is ASCII. `style: "mask"` keeps the first character and the
 * domain, as `maskEmail` does.
 */
export const emailDetector: RedactionDetectorType = createPatternDetector({
    entityType: "EMAIL_ADDRESS",
    pattern: emailPattern,
    maximumLength: 320,
    isValidMatch: isEmail,
    mask: maskWith(maskEmail),
});
