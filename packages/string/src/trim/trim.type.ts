/** Options for `trim`, `trimStart`, and `trimEnd`. */
export type TrimOptionsType = {
    value: string;
    /**
     * Graphemes to remove. Omit to remove Unicode whitespace.
     */
    characters?: string;
};
