export type ReplaceAllOccurrencesOptionsType = {
    /** Text to edit. A non-string returns `undefined`. */
    value: string;
    /** A string is a literal match. A `RegExp` is copied with the global flag. */
    pattern: string | RegExp;
    /** Literal replacement. `$` is not a token. */
    replacement: string;
};
