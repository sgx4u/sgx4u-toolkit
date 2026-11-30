/** Arguments for `getPercentage`. */
export type GetPercentageArgumentsType = {
    /**
     * The portion of `whole`.
     */
    part: number;
    /**
     * The total that `part` is compared with. Zero returns `undefined`.
     */
    whole: number;
};
