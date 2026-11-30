/** Options for `trim`, `trimStart`, and `trimEnd`. */
export type TrimOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * Graphemes to remove. Omit to remove Unicode whitespace.
     *
     * @defaultValue Unicode whitespace.
     */
    characters?: string;
};
