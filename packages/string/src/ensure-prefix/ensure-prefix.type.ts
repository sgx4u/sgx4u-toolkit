export type EnsurePrefixOptionsType = {
    /** Text to edit. A non-string returns `undefined`. */
    value: string;
    /** Text added when `value` does not already start with it. */
    prefix: string;
};
