/** Arguments for `createInclusiveRange`. */
export type CreateInclusiveRangeArgumentsType = {
    /**
     * First value of the closed sequence.
     */
    start: number;
    /**
     * Last value of the closed sequence, when it lands on a step.
     */
    end: number;
    /**
     * Distance between successive values.
     *
     * @defaultValue `1`
     */
    step?: number;
};
