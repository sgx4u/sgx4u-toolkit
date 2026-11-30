/** Import one name and a bundler can drop the rest. */

export { all } from "./all/all.js";
export { allPass } from "./all-pass/all-pass.js";
export { any } from "./any/any.js";
export { anyPass } from "./any-pass/any-pass.js";
export { areEqual } from "./are-equal/are-equal.js";
export { countTrue } from "./count-true/count-true.js";
export { createBoolean } from "./create-boolean/create-boolean.js";
export type {
    BooleanConfigType,
    BooleanInstanceType,
    ParseBooleanResultType,
} from "./create-boolean/create-boolean.type.js";
export { exactlyOne } from "./exactly-one/exactly-one.js";
export { exactlyOnePass } from "./exactly-one-pass/exactly-one-pass.js";
export { formatBoolean } from "./format-boolean/format-boolean.js";
export type {
    BooleanCapitalizationType,
    BooleanFormatStyleType,
    FormatBooleanInputType,
} from "./format-boolean/format-boolean.type.js";
export { getBooleanWords } from "./get-boolean-words/get-boolean-words.js";
export type {
    BooleanWordCategoryType,
    BooleanWordsType,
    GetBooleanWordsInputType,
} from "./get-boolean-words/get-boolean-words.type.js";
export { implies } from "./implies/implies.js";
export type { ImpliesInputType } from "./implies/implies.type.js";
export { impliesPass } from "./implies-pass/implies-pass.js";
export type { ImpliesPassInputType } from "./implies-pass/implies-pass.type.js";
export { isBoolean } from "./is-boolean/is-boolean.js";
export { isFalsy } from "./is-falsy/is-falsy.js";
export { isMajorityTrue } from "./is-majority-true/is-majority-true.js";
export { isParseableBoolean } from "./is-parseable-boolean/is-parseable-boolean.js";
export type { IsParseableBooleanInputType } from "./is-parseable-boolean/is-parseable-boolean.type.js";
export { isTruthy } from "./is-truthy/is-truthy.js";
export { listBooleanLocales } from "./list-boolean-locales/list-boolean-locales.js";
export { nand } from "./nand/nand.js";
export { negate } from "./negate/negate.js";
export { none } from "./none/none.js";
export { nonePass } from "./none-pass/none-pass.js";
export { nor } from "./nor/nor.js";
export { not } from "./not/not.js";
export { parseBoolean } from "./parse-boolean/parse-boolean.js";
export type {
    BooleanParseOptionsType,
    ParseBooleanInputType,
    WordListModeType,
} from "./parse-boolean/parse-boolean.type.js";
export { toggle } from "./toggle/toggle.js";
export { xnor } from "./xnor/xnor.js";
export { xor } from "./xor/xor.js";

export type { PredicateType } from "./types/predicate.type.js";
