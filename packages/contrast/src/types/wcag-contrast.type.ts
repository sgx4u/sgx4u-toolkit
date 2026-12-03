/**
 * WCAG 2.2 contrast level.
 *
 * `AA` is the minimum contrast required for conformance. `AAA` is the
 * enhanced contrast level.
 */
export type WcagContrastLevelType = "AA" | "AAA";

/**
 * What the contrast ratio is used for.
 *
 * `large-text` is text of at least 18pt, or at least 14pt and bold.
 * `non-text` covers user interface components and graphical objects.
 */
export type WcagContrastUsageType = "normal-text" | "large-text" | "non-text";

/**
 * The strongest WCAG 2.2 level a contrast ratio meets.
 *
 * `fail` means the ratio is below the AA threshold for the usage.
 */
export type WcagContrastRatingType = "AAA" | "AA" | "fail";
