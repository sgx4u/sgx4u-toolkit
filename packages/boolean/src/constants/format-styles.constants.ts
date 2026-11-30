import type {
    BooleanCapitalizationType,
    BooleanFormatStyleType,
} from "../format-boolean/format-boolean.type.js";

/** Styles `formatBoolean` accepts, in documentation order. */
export const booleanFormatStyles: readonly BooleanFormatStyleType[] = [
    "true-false",
    "yes-no",
    "on-off",
    "enabled-disabled",
    "y-n",
    "t-f",
    "1-0",
];

/** Capitalization settings `formatBoolean` accepts. */
export const booleanCapitalizations: readonly BooleanCapitalizationType[] = [
    "lower",
    "sentence",
    "upper",
];

/**
 * Lowercase English spelling for each style, as `[trueWord, falseWord]`.
 *
 * `yes-no` and `y-n` may be replaced by a locale's primary word later.
 */
export const englishStyleWords: Readonly<
    Record<BooleanFormatStyleType, readonly [string, string]>
> = {
    "true-false": ["true", "false"],
    "yes-no": ["yes", "no"],
    "on-off": ["on", "off"],
    "enabled-disabled": ["enabled", "disabled"],
    "y-n": ["y", "n"],
    "t-f": ["t", "f"],
    "1-0": ["1", "0"],
};
