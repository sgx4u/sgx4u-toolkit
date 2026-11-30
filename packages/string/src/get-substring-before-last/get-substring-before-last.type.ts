export type GetSubstringBeforeLastOptionsType = {
    /** Text to search. A non-string returns `undefined`. */
    value: string;
    /** The last match is the cut. */
    separator: string;
    /**
     * `"empty"` returns `""`. `"whole"` returns `value`.
     *
     * @defaultValue `"empty"`
     */
    missing?: "empty" | "whole";
};
