export type RepeatStringOptionsType = {
    /**
     * Text to repeat. A non-string returns `undefined` after `count` is checked.
     */
    value: string;
    /** How many times to repeat. Zero returns an empty string. */
    count: number;
};
