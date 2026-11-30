export type SplitLinesOptionsType = {
    /**
     * Text to split. A bare string is also accepted. A non-string returns `undefined`.
     */
    value: string;
    /**
     * Drop lines whose length is 0. A line of spaces is kept.
     *
     * @defaultValue false
     */
    omitEmpty?: boolean;
};
