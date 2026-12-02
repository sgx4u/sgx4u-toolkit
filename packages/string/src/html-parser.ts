/**
 * Public entry for `@sgx4u/string/html-parser`.
 *
 * Re-exports only. The root entry does not import this module.
 */
export { getHTMLAttributeURLScheme } from "./get-html-attribute-url-scheme/get-html-attribute-url-scheme.js";
export { parseHTMLFragment } from "./parse-html-fragment/parse-html-fragment.js";
export type {
    HTMLFragmentType,
    HTMLNodeType,
    ParseHTMLFragmentOptionsType,
} from "./parse-html-fragment/parse-html-fragment.type.js";
export { tokenizeHTML } from "./tokenize-html/tokenize-html.js";
export type {
    HTMLAttributeType,
    HTMLTokenType,
} from "./tokenize-html/tokenize-html.type.js";
