export type IsCUID2OptionsType = {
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
