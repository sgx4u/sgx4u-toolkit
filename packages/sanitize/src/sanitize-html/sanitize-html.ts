import { createSanitizer } from "../create-sanitizer/create-sanitizer.js";
import type { SanitizerType } from "../create-sanitizer/create-sanitizer.type.js";

/**
 * The default sanitizer, built when this module loads so a later
 * `Object.prototype` mutation cannot change its policy.
 */
const defaultSanitizer: SanitizerType = createSanitizer();

/**
 * Returns `html` with everything outside the default allowlist removed.
 *
 * The input is parsed with `parseHTMLFragment` and written back from the
 * tree, never echoed. Disallowed elements are dropped with their subtree,
 * other attributes are dropped, and a URL attribute with a scheme other
 * than `http`, `https`, or `mailto` is dropped. Text and attribute values
 * are escaped, so sanitizing the output again returns it unchanged.
 *
 * @param html - Untrusted HTML.
 * @returns HTML that holds only the default allowlist.
 * @throws {@link TypeError} When `html` is not a string.
 * @example
 * sanitizeHTML('<p onclick="x()">Hi<script>alert(1)</script></p>')
 * // "<p>Hi</p>"
 */
export function sanitizeHTML(html: string): string {
    return defaultSanitizer.sanitizeHTML(html);
}
