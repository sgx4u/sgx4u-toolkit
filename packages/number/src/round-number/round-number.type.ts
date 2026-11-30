import type { RoundingModeType } from "../types/rounding-mode.type.js";

/** Arguments for `roundNumber`. */
export type RoundNumberArgumentsType = {
    /**
     * The finite number to round.
     */
    value: number;
    /**
     * Digits after the decimal point. A negative value rounds to tens and hundreds.
     *
     * @defaultValue `0`
     */
    precision?: number;
    /**
     * How halfway cases round.
     *
     * @defaultValue `"halfExpand"`
     */
    mode?: RoundingModeType;
};
