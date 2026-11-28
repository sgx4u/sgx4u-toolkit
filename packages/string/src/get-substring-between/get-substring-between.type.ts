export type GetSubstringBetweenOptionsType = {
    value: string;
    start: string;
    end: string;
    /** @defaultValue `"empty"` */ missing?: "empty" | "whole";
};
