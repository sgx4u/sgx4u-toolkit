import type { EscapeHTMLEntitiesOptionsType } from "../escape-html-entities/escape-html-entities.type.js";
import type { HtmlEntityLevelType } from "../escape-html-entities/escape-html-entities.type.js";
import type { StringConfigType } from "../types/string-config.type.js";
import type { UnescapeHTMLEntitiesOptionsType } from "../unescape-html-entities/unescape-html-entities.type.js";

/**
 * Config for `createHTMLEntities`.
 *
 * `level` is bound into both functions. Other {@link StringConfigType} keys are
 * accepted so one config object can be shared. Any other key throws
 * `RangeError`.
 */
export type HTMLEntitiesConfigType = StringConfigType & {
    /**
     * Level bound into both functions. A call can still pass its own `level`.
     *
     * @defaultValue `"html5"`
     */
    level?: HtmlEntityLevelType;
};

/** Escape and unescape functions that share one bound level. */
export type HTMLEntitiesToolkitType = {
    /**
     * Escapes markup characters at the bound level.
     *
     * @returns The escaped text, or `undefined` when `value` is not a string.
     */
    escapeHTMLEntities(value: string): string | undefined;
    /**
     * @param options - `value` and an optional `level` that overrides the bound one.
     * @returns The escaped text, or `undefined` when `value` is not a string.
     */
    escapeHTMLEntities(
        options: EscapeHTMLEntitiesOptionsType,
    ): string | undefined;
    /**
     * Decodes character references at the bound level.
     *
     * @returns The decoded text, or `undefined` when `value` is not a string.
     */
    unescapeHTMLEntities(value: string): string | undefined;
    /**
     * @param options - `value` and an optional `level` that overrides the bound one.
     * @returns The decoded text, or `undefined` when `value` is not a string.
     */
    unescapeHTMLEntities(
        options: UnescapeHTMLEntitiesOptionsType,
    ): string | undefined;
};

export type { HtmlEntityLevelType } from "../escape-html-entities/escape-html-entities.type.js";
