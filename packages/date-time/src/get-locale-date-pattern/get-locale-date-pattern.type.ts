import type { LocaleOptionsType } from "../types/options.type.js";

export type GetLocaleDatePatternParamsType = LocaleOptionsType & {
    /**
     * The `Intl` date style used to discover the pattern.
     *
     * @defaultValue `"short"`
     */
    style?: "short" | "medium";
};
