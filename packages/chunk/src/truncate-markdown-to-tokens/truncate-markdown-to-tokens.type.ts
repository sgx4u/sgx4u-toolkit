import type { CountTokensType } from "../chunk-text/chunk-text.type.js";

/** How much of the document a truncation marker should describe. */
export interface TruncationOmittedType {
    /** Blocks that were not included in full. A partial block counts. */
    blocks: number;

    /** `countTokens` of the source suffix that was not kept. */
    tokens: number;
}

/**
 * Builds the marker appended after a truncated document.
 *
 * Return `""` to add no characters. The marker's own tokens count toward
 * `maxTokens`.
 */
export type TruncationMarkerType = (omitted: TruncationOmittedType) => string;

/** Arguments for `truncateMarkdownToTokens`. */
export interface TruncateMarkdownToTokensArgumentsType {
    /** The Markdown document to trim. */
    markdown: string;

    /**
     * Hard ceiling for the returned document, in tokens, including the marker.
     */
    maxTokens: number;

    /**
     * Counts tokens for the budget, the marker, and `estimatedTokens`.
     *
     * @defaultValue estimateTokenCount
     */
    countTokens?: CountTokensType;

    /**
     * Builds the omission marker, or `null` to append nothing.
     *
     * The default marker is
     * `<!-- truncated: N blocks, ~T tokens omitted -->`.
     *
     * @defaultValue the default HTML comment
     */
    marker?: TruncationMarkerType | null;

    /**
     * Code lines a partial fence must keep, besides the fence lines.
     *
     * A fence shorter than this, or one that cannot fit this many lines,
     * is dropped instead of split.
     *
     * @defaultValue 3
     */
    minimumCodeLines?: number;
}

/** The trimmed document and what was dropped. */
export interface TruncateMarkdownToTokensResultType {
    /** The kept Markdown, plus one marker when `truncated` is true and a marker is set. */
    markdown: string;

    /** False when `markdown` is the input unchanged. */
    truncated: boolean;

    /** Blocks that were not included in full. Zero when `truncated` is false. */
    omittedBlocks: number;

    /** `countTokens` of the returned `markdown`. Always `<= maxTokens`. */
    estimatedTokens: number;
}
