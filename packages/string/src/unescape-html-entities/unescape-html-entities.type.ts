import type { HtmlEntityLevelType } from "../escape-html-entities/escape-html-entities.type.js";

export type UnescapeHTMLEntitiesOptionsType = {
    /** The text that may contain character references. */
    value: string;
    /**
     * Which named characters are recognized. Numeric references are
     * recognized at every level.
     *
     * @defaultValue `"xml"`
     */
    level?: HtmlEntityLevelType;
};

export type { HtmlEntityLevelType } from "../escape-html-entities/escape-html-entities.type.js";
