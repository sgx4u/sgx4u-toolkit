import { unescapeHTMLCall } from "../utils/html-entity-codec.util.js";
import type { UnescapeHTMLEntitiesOptionsType } from "./unescape-html-entities.type.js";

export type {
    HtmlEntityLevelType,
    UnescapeHTMLEntitiesOptionsType,
} from "./unescape-html-entities.type.js";

/**
 * Decodes HTML character references in `value`.
 *
 * The default level is `"html5"`. Named references use the selected level.
 * Names in the HTML optional
 * semicolon list may omit the semicolon, and so may numeric references.
 * Decimal (`&#60;`) and hexadecimal (`&#x3C;`) forms are both accepted.
 * An unknown reference is left unchanged. A non-string returns
 * `undefined`. The input is not changed.
 *
 * @throws {@link TypeError} When `level` is present and is not a string.
 * @throws {@link RangeError} When `level` is not `xml`, `html4`, or `html5`.
 */
export function unescapeHTMLEntities(value: string): string | undefined;
/** @returns The decoded text, or `undefined` when `value` is not a string. */
export function unescapeHTMLEntities(
    options: UnescapeHTMLEntitiesOptionsType,
): string | undefined;
/** @returns The decoded text, or `undefined` when `value` is not a string. */
export function unescapeHTMLEntities(
    valueOrOptions: unknown,
): string | undefined {
    return unescapeHTMLCall({
        valueOrOptions,
        fallback: "html5",
        functionName: "unescapeHTMLEntities",
    });
}
