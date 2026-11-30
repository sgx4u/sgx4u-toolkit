/** The India Post region and postal circle of a PIN code. */
export type PINCodeRegionType = {
    /**
     * Postal region named by the first digit.
     *
     * `1` and `2` Northern, `3` and `4` Western, `5` and `6` Southern,
     * `7` and `8` Eastern, `9` Army Postal Service.
     */
    region: string;

    /**
     * Postal circle named by the first two digits.
     *
     * `undefined` when those two digits are not in the India Post circle
     * table, for example `10` or `29`.
     */
    circle: string | undefined;
};
