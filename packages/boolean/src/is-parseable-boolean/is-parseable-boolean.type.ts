import type { BooleanParseOptionsType } from "../parse-boolean/parse-boolean.type.js";

/**
 * `isParseableBoolean` argument when the call sets options.
 *
 * `fallback` is not part of this input. A recognized value is `true` or
 * `false` before any fallback is applied.
 */
export type IsParseableBooleanInputType = BooleanParseOptionsType & {
    /** Value to recognize. Objects and arrays are not tokens. */
    value: unknown;
};
