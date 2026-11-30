/**
 * Container nesting allowed when `maximumDepth` is omitted, and the fixed cap
 * for `repairJSON`. `repairJSON` serializes with `JSON.stringify`, which
 * recurses and throws `RangeError` a few thousand levels deep.
 */
export const defaultMaximumDepth = 512;

/**
 * Nesting cap for `extractJSON`, which has no depth option. It returns a
 * slice and never serializes, and the scan is iterative, so this only
 * bounds memory.
 */
export const extractMaximumDepth = 1_000_000;
