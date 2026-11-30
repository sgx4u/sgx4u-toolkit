import type { CaseNameType } from "../types/case-name.type.js";
import type { CaseConversionOptionsType } from "../types/case-conversion.type.js";
import type { TitleCaseStyleType } from "../types/string-unit.type.js";

export type ConvertCaseOptionsType = Omit<
    CaseConversionOptionsType,
    "value"
> & {
    /** The text this function reads. */
    value: string;
    /** The case to convert to. */
    case: CaseNameType;
    /**
     * Title-case style. Used when `case` is `"title"`.
     *
     * @defaultValue `"capitalize-every-word"`
     */
    style?: TitleCaseStyleType;
    /**
     * Title-case small words. Used when `case` is `"title"`.
     *
     * @defaultValue The small-word list for `style`.
     */
    smallWords?: readonly string[];
};
