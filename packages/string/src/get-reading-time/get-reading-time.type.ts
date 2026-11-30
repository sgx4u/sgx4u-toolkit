export type GetReadingTimeOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * Words read in one minute.
     *
     * @defaultValue 200
     */
    wordsPerMinute?: number;
};
