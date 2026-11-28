import type { RoundingModeType } from "../types/rounding-mode.type.js";

/** Every rounding mode this package accepts, in documentation order. */
export const roundingModes: readonly RoundingModeType[] = [
    "ceil",
    "floor",
    "expand",
    "trunc",
    "halfCeil",
    "halfFloor",
    "halfExpand",
    "halfTrunc",
    "halfEven",
];
