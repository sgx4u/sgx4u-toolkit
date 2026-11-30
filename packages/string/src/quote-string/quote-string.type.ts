import type { QuoteStyleType } from "../types/quote-style.type.js";

/** Options for `quoteString`. */
export type QuoteStringOptionsType = {
    /** The text to wrap. */
    value: string;
    /**
     * Which quote to wrap `value` in.
     *
     * @defaultValue `"double"`
     */
    style?: QuoteStyleType;
};
