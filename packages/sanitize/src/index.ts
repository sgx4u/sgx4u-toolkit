/**
 * Public entry for `@sgx4u/sanitize`.
 *
 * Re-exports only. This package is private and has not been audited.
 * Do not use it to protect production systems until an outside security
 * audit is complete. The audit must also cover `@sgx4u/string/html-parser`.
 */
export { createSanitizer } from "./create-sanitizer/create-sanitizer.js";
export type {
    CompleteSanitizerConfigType,
    ResolvedElementPolicyType,
    ResolvedSanitizerConfigType,
    SanitizerAttributeEntryType,
    SanitizerConfigType,
    SanitizerElementEntryType,
    SanitizerType,
} from "./create-sanitizer/create-sanitizer.type.js";
export { defaultSanitizerConfig } from "./default-sanitizer-config.js";
export { sanitizeHTML } from "./sanitize-html/sanitize-html.js";
