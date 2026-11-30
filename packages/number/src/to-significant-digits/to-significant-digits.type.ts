import type { RoundingModeType } from "../types/rounding-mode.type.js";

/** Arguments for `toSignificantDigits`. */
export type ToSignificantDigitsArgumentsType = {
    /**
     * The finite number to round.
     */
    value: number;
    /**
     * How many significant digits to keep.
     */
    digits: number;
    /**
     * How halfway cases round.
     *
     * @defaultValue `"halfExpand"`
     */
    mode?: RoundingModeType;
};
