export type WrapTextOptionsType = {
    /** Text to wrap. A non-string returns `undefined`. */
    value: string;
    /** The maximum display width of a line, including `indent`. */
    maximumWidth: number;
    /**
     * Split a word that is wider than the line. A single grapheme is never split.
     *
     * @defaultValue true
     */
    breakLongWords?: boolean;
    /**
     * Separator between wrapped lines.
     *
     * @defaultValue `"\n"`
     */
    newline?: string;
    /**
     * Prefix on every line, including the first.
     *
     * @defaultValue `""`
     */
    indent?: string;
};
