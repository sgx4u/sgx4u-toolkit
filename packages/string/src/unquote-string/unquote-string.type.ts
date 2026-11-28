/** Which quote `quoteString` and `unquoteString` use. */
export type QuoteStyleType = "double" | "single" | "backtick";

export type UnquoteStringOptionsType = {
    value: string;
    /**
     * Which quote to remove. Omit to accept `"`, `'`, or a backtick when
     * both ends use that same character.
     */
    style?: QuoteStyleType;
};
