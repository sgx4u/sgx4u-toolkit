import type { CountTokensType, TruncationMarkerType } from "@sgx4u/chunk";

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

    /**
     * Hard ceiling for the returned Markdown, in tokens, marker included.
     * The Markdown is trimmed to whole blocks, never ends on a heading, and
     * ends with the omission marker.
     *
     * @defaultValue `undefined`, which returns the whole document
     */
    maxTokens?: number;

    /**
     * Counts tokens for the budget and for `estimatedTokens`. Must return
     * a non-negative finite number.
     *
     * @defaultValue `estimateTokenCount` from `@sgx4u/chunk`
     */
    countTokens?: CountTokensType;

    /**
     * Builds the marker appended after trimmed Markdown from the number of
     * omitted blocks and tokens, or `null` to append nothing. The marker's
     * tokens count toward `maxTokens`.
     *
     * @defaultValue a marker like `<!-- truncated: 3 blocks, ~120 tokens omitted -->`
     */
    truncationMarker?: TruncationMarkerType | null;

    /**
     * Code lines a trimmed fence must keep besides the fence lines. A fence
     * that cannot keep this many is dropped instead of cut.
     *
     * @defaultValue `3`
     */
    minimumCodeLines?: number;
}

/** What `toMarkdown` returns for an options object. */
export interface ToMarkdownResultType {
    /** The Markdown. Empty when the HTML has no visible content. */
    markdown: string;

    /** Whether `maxTokens` cut the Markdown. Always `false` without `maxTokens`. */
    truncated: boolean;

    /** Blocks that were not kept in full. A partly kept block counts. */
    omittedBlocks: number;

    /** `countTokens` of `markdown`. With `maxTokens` it is never above it. */
    estimatedTokens: number;
}
