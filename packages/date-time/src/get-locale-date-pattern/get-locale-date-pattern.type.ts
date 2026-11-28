import type { LocaleOptionsType } from "../types/options.type.js";

export type GetLocaleDatePatternArgumentsType = LocaleOptionsType & {
    /**
     * The `Intl` date style used to discover the pattern.
     *
     * @defaultValue `"short"`
     */
    style?: "short" | "medium";
};
