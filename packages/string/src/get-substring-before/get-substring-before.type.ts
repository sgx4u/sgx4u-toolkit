export type GetSubstringBeforeOptionsType = {
    /** Text to search. A non-string returns `undefined`. */
    value: string;
    /** The first match is the cut. */
    separator: string;
    /**
     * `"empty"` returns `""`. `"whole"` returns `value`.
     *
     * @defaultValue `"empty"`
     */
    missing?: "empty" | "whole";
};
