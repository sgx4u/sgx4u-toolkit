export type IndentOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * How many times to repeat `character`.
     *
     * @defaultValue 1
     */
    count?: number;
    /**
     * The indent character.
     *
     * @defaultValue `" "`
     */
    character?: string;
};
