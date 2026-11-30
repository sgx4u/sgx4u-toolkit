export type SplitOnceOptionsType = {
    /** Text to split. A non-string returns `undefined`. */
    value: string;
    /** The literal separator. An empty string throws. */
    separator: string;
    /**
     * `"start"` uses the first match. `"end"` uses the last.
     *
     * @defaultValue `"start"`
     */
    from?: "start" | "end";
};
