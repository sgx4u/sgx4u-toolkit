/**
 * Public entry for `@sgx4u/string/html-entities`.
 *
 * Re-exports only. The root entry does not import this module.
 */
export { createHTMLEntities } from "./create-html-entities/create-html-entities.js";
export type {
    HTMLEntitiesConfigType,
    HTMLEntitiesToolkitType,
} from "./create-html-entities/create-html-entities.type.js";
export { escapeHTMLEntities } from "./escape-html-entities/escape-html-entities.js";
export type {
    EscapeHTMLEntitiesOptionsType,
    HtmlEntityLevelType,
} from "./escape-html-entities/escape-html-entities.type.js";
export { unescapeHTMLEntities } from "./unescape-html-entities/unescape-html-entities.js";
export type { UnescapeHTMLEntitiesOptionsType } from "./unescape-html-entities/unescape-html-entities.type.js";
