/**
 * What to leave out of the Markdown.
 *
 * - `"default"` keeps everything that is readable text.
 * - `"llm"` also drops page chrome, hidden content, empty links, and
 *   tracking images, so a prompt holds only what the page says.
 */
export type ToMarkdownPresetType = "default" | "llm";

/** Arguments for `toMarkdown` when it is called with an options object. */
export interface ToMarkdownArgumentsType {
    /** The HTML to convert: a whole document or a fragment. */
    html: string;

    /**
     * The set of elements to leave out. See {@link ToMarkdownPresetType}.
     *
     * @defaultValue `"default"`
     */
    preset?: ToMarkdownPresetType;

    /**
     * Absolute URL that relative `href` and `src` values are resolved
     * against. A value the URL parser rejects is kept as written.
     *
     * @defaultValue `undefined`, which keeps every URL as written
     */
    baseURL?: string;

    /**
     * More element names to remove with their content, on top of the
     * elements that are always removed. ASCII letters are matched without
     * regard to case.
     *
     * @defaultValue `[]`
     */
    dropElements?: readonly string[];
}

/** What `toMarkdown` returns for an options object. */
export interface ToMarkdownResultType {
    /** The Markdown. Empty when the HTML has no visible content. */
    markdown: string;
}
