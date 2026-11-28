/** A bare string uses a comma delimiter. */
export type EscapeCSVOptionsType = {
    /** One CSV field. */
    value: string;
    /**
     * The field separator the field is checked against.
     *
     * An empty delimiter is rejected.
     *
     * @defaultValue `","`
     */
    delimiter?: string;
};
