import type {
    ChunkArgumentsType,
    ChunkPresetType,
    ChunkType,
    CountTokensType,
} from "../chunk-text/chunk-text.type.js";
import type {
    TruncateMarkdownToTokensArgumentsType,
    TruncateMarkdownToTokensResultType,
} from "../truncate-markdown-to-tokens/truncate-markdown-to-tokens.type.js";

/**
 * Defaults stored by `createChunker`.
 *
 * A value passed on a later call replaces the stored one. There is no
 * module-level copy of this object.
 */
export interface CreateChunkerArgumentsType {
    /**
     * Default hard ceiling, in tokens.
     *
     * @defaultValue 800
     */
    maxTokens?: number;

    /**
     * Default overlap, in tokens.
     *
     * @defaultValue 120
     */
    overlapTokens?: number;

    /**
     * Default token counter.
     *
     * @defaultValue estimateTokenCount
     */
    countTokens?: CountTokensType;

    /**
     * Default BCP 47 tag for sentence, word, and grapheme boundaries.
     *
     * Also used when the chunker's `truncateMarkdownToTokens` splits a
     * paragraph or list item. The standalone function uses `"en"`.
     *
     * @defaultValue "en"
     */
    locale?: string;

    /**
     * Default size pair. Explicit sizes on this object replace it.
     *
     * @defaultValue "default"
     */
    preset?: ChunkPresetType;
}

/**
 * `truncateMarkdownToTokens` with the chunker's `maxTokens` already applied.
 *
 * A call can still pass `maxTokens` and replace the stored one.
 */
export type BoundTruncateMarkdownArgumentsType = Omit<
    TruncateMarkdownToTokensArgumentsType,
    "maxTokens"
> & {
    /**
     * Hard ceiling, in tokens. Falls back to the chunker's `maxTokens`.
     *
     * @defaultValue the chunker's maxTokens
     */
    maxTokens?: number;
};

/** Functions returned by `createChunker`. They do not share mutable state. */
export interface ChunkerType {
    /** Splits plain text. Call arguments replace the stored defaults. */
    chunkText: (chunkTextArguments: ChunkArgumentsType) => ChunkType[];

    /** Splits Markdown. Call arguments replace the stored defaults. */
    chunkMarkdown: (chunkMarkdownArguments: ChunkArgumentsType) => ChunkType[];

    /** Trims Markdown. `maxTokens` and `countTokens` fall back to the chunker. */
    truncateMarkdownToTokens: (
        truncateArguments: BoundTruncateMarkdownArgumentsType,
    ) => TruncateMarkdownToTokensResultType;
}
