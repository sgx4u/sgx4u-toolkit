import type { QuoteStyleType } from "../types/quote-style.type.js";

export type { QuoteStyleType };

/** Options for `unquoteString`. */
export type UnquoteStringOptionsType = {
    /** The text to unwrap. */
    value: string;
    /**
     * Which quote to remove.
     *
     * @defaultValue Any matching pair of `"`, `'`, or a backtick.
     */
    style?: QuoteStyleType;
};
