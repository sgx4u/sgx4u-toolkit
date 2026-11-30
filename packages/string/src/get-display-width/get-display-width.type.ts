export type GetDisplayWidthOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * When `true`, each code unit of an ANSI escape counts as width 1.
     *
     * @defaultValue false
     */
    countAnsiEscapeCodes?: boolean;
};
