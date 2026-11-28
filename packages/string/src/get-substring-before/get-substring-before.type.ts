export type GetSubstringBeforeOptionsType = {
    value: string;
    separator: string;
    /** @defaultValue `"empty"` */
    missing?: "empty" | "whole";
};
