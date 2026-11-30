export type IsCUID2OptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * Expected length, counting every character.
     *
     * The first character is still a lowercase letter.
     *
     * @defaultValue 24
     */
    length?: number;
};
