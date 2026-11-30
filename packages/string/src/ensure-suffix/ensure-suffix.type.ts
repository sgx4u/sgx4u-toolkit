export type EnsureSuffixOptionsType = {
    /** Text to edit. A non-string returns `undefined`. */
    value: string;
    /** Text added when `value` does not already end with it. */
    suffix: string;
};
