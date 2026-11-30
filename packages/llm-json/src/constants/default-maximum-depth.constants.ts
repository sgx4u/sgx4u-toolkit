/** Container nesting `parsePartialJSON` allows when `maximumDepth` is omitted. */
export const defaultMaximumDepth = 512;

/**
 * Nesting cap for `extractJSON` and `repairJSON`, which have no depth option.
 * The parser is iterative, so this only bounds memory.
 */
export const repairMaximumDepth = 1_000_000;
