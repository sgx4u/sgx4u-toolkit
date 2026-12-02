import { chunkMarkdownWithOptions } from "../chunk-markdown/chunk-markdown.js";
import { chunkTextWithOptions } from "../chunk-text/chunk-text.js";
import type { ChunkArgumentsType } from "../chunk-text/chunk-text.type.js";
import { truncateMarkdownToTokens } from "../truncate-markdown-to-tokens/truncate-markdown-to-tokens.js";
import {
    assertOptionsRecord,
    resolveChunkOptions,
} from "../utils/resolve-chunk-options.util.js";
import type {
    BoundTruncateMarkdownArgumentsType,
    ChunkerType,
    CreateChunkerArgumentsType,
} from "./create-chunker.type.js";

/**
 * Returns chunking functions with `config` bound in as the defaults.
 *
 * A defined field on a later call replaces the stored default for that
 * call. An omitted field, or one set to `undefined`, keeps the stored
 * default. Two chunkers do not share option objects, and nothing is
 * written to module state. The package functions stay on their own
 * defaults. Validation runs now: a bad size or locale throws before the
 * chunker is returned.
 *
 * @throws {TypeError} When `config` is not an object, or `countTokens`, `locale`, or `preset` has the wrong type.
 * @throws {RangeError} When a stored size is out of range or `locale` is rejected.
 * @example
 * createChunker({ maxTokens: 200, overlapTokens: 20 }).chunkText({
 *     text: "hello",
 * }).length;
 * // 1
 */
export function createChunker(
    config?: CreateChunkerArgumentsType,
): ChunkerType {
    if (config !== undefined) {
        assertOptionsRecord(config, "config", "createChunker");
    }
    const bound = resolveChunkOptions(
        undefined,
        config ?? {},
        "createChunker",
        "config",
    );

    return {
        chunkText(chunkTextArguments: ChunkArgumentsType) {
            assertOptionsRecord(chunkTextArguments, "options", "chunkText");
            return chunkTextWithOptions(
                chunkTextArguments.text,
                resolveChunkOptions(
                    bound,
                    chunkTextArguments,
                    "chunkText",
                    "options",
                ),
            );
        },
        chunkMarkdown(chunkMarkdownArguments: ChunkArgumentsType) {
            assertOptionsRecord(
                chunkMarkdownArguments,
                "options",
                "chunkMarkdown",
            );
            return chunkMarkdownWithOptions(
                chunkMarkdownArguments.text,
                resolveChunkOptions(
                    bound,
                    chunkMarkdownArguments,
                    "chunkMarkdown",
                    "options",
                ),
            );
        },
        truncateMarkdownToTokens(
            truncateArguments: BoundTruncateMarkdownArgumentsType,
        ) {
            assertOptionsRecord(
                truncateArguments,
                "options",
                "truncateMarkdownToTokens",
            );
            return truncateMarkdownToTokens({
                markdown: truncateArguments.markdown,
                maxTokens: truncateArguments.maxTokens ?? bound.maxTokens,
                locale: truncateArguments.locale ?? bound.locale,
                ...(truncateArguments.countTokens !== undefined
                    ? { countTokens: truncateArguments.countTokens }
                    : { countTokens: bound.countTokens }),
                ...(truncateArguments.marker !== undefined
                    ? { marker: truncateArguments.marker }
                    : {}),
                ...(truncateArguments.minimumCodeLines !== undefined
                    ? {
                          minimumCodeLines: truncateArguments.minimumCodeLines,
                      }
                    : {}),
            });
        },
    };
}
