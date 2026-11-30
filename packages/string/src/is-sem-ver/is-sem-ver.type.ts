export type IsSemVerOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * When `true`, one leading `v` or `V` is accepted.
     *
     * @defaultValue false
     */
    allowPrefixV?: boolean;
};
