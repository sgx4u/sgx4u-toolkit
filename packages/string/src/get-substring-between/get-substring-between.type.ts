export type GetSubstringBetweenOptionsType = {
    /** Text to search. A non-string returns `undefined`. */
    value: string;
    /** The first occurrence opens the range. */
    start: string;
    /** The first occurrence after `start` closes the range. */
    end: string;
    /**
     * Used when either marker is absent.
     *
     * @defaultValue `"empty"`
     */
    missing?: "empty" | "whole";
};
