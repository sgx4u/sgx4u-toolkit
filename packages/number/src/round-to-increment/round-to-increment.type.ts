import type { RoundingModeType } from "../types/rounding-mode.type.js";

/** Arguments for `roundToIncrement`. */
export type RoundToIncrementArgumentsType = {
    /**
     * The finite number to round.
     */
    value: number;
    /**
     * Positive step the result must land on.
     */
    increment: number;
    /**
     * How halfway cases round.
     *
     * @defaultValue `"halfExpand"`
     */
    mode?: RoundingModeType;
};
