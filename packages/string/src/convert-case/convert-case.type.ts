import type { CaseNameType } from "../types/case-name.type.js";
import type { CaseConversionOptionsType } from "../types/case-conversion.type.js";
import type { TitleCaseStyleType } from "../types/string-unit.type.js";

export type ConvertCaseOptionsType = Omit<
    CaseConversionOptionsType,
    "value"
> & {
    value: string;
    case: CaseNameType;
    /** Title-case style. Used when `case` is `"title"`. */
    style?: TitleCaseStyleType;
    /** Title-case small words. Used when `case` is `"title"`. */
    smallWords?: readonly string[];
};
