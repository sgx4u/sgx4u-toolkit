/** Import one name and a bundler can drop the rest. */

export { getContrastRatio } from "./get-contrast-ratio/get-contrast-ratio.js";
export type { GetContrastRatioArgumentsType } from "./get-contrast-ratio/get-contrast-ratio.type.js";
export { getNearestPassingColor } from "./get-nearest-passing-color/get-nearest-passing-color.js";
export type { GetNearestPassingColorArgumentsType } from "./get-nearest-passing-color/get-nearest-passing-color.type.js";
export { getRelativeLuminance } from "./get-relative-luminance/get-relative-luminance.js";
export { getWCAGContrastLevel } from "./get-wcag-contrast-level/get-wcag-contrast-level.js";
export type { GetWCAGContrastLevelArgumentsType } from "./get-wcag-contrast-level/get-wcag-contrast-level.type.js";
export { meetsWCAGContrast } from "./meets-wcag-contrast/meets-wcag-contrast.js";
export type { MeetsWCAGContrastArgumentsType } from "./meets-wcag-contrast/meets-wcag-contrast.type.js";
export { parseColor } from "./parse-color/parse-color.js";
export type { RGBColor } from "./parse-color/parse-color.type.js";
export type {
    WCAGContrastLevelType,
    WCAGContrastRatingType,
    WCAGContrastUsageType,
} from "./types/wcag-contrast.type.js";
