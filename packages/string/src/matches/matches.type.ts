export type MatchesOptionsType = {
    /** Text to test. A non-string returns `false` and does not throw. */
    value: string;
    /**
     * A string is a literal substring. A `RegExp` is tested on a copy so `lastIndex` stays put.
     */
    pattern: string | RegExp;
};
