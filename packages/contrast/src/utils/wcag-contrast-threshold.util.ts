import type {
    WCAGContrastLevelType,
    WCAGContrastUsageType,
} from "../types/wcag-contrast.type.js";

/**
 * WCAG 2.2 contrast thresholds.
 *
 * Non-text contrast has no AAA success criterion. The AAA column uses the
 * AA non-text threshold of 3 so a passing non-text pair meets both levels.
 */
const wcagContrastThresholds: Record<
    WCAGContrastUsageType,
    Record<WCAGContrastLevelType, number>
> = {
    "normal-text": { AA: 4.5, AAA: 7 },
    "large-text": { AA: 3, AAA: 4.5 },
    "non-text": { AA: 3, AAA: 3 },
};

/** The minimum contrast ratio for `level` and `usage`. */
export function wcagContrastThreshold(
    level: WCAGContrastLevelType,
    usage: WCAGContrastUsageType,
): number {
    return wcagContrastThresholds[usage][level];
}
