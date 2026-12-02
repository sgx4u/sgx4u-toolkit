import { describeReceived } from "@sgx4u/internal";
import {
    estimateTokenCount,
    truncateMarkdownToTokens,
    type CountTokensType,
} from "@sgx4u/chunk";

import type { ConversionSettingsType } from "./read-settings.js";
import type { ToMarkdownResultType } from "./to-markdown.type.js";

/**
 * Describes the finished Markdown and trims it to `maxTokens` when one is set.
 *
 * Trimming is `truncateMarkdownToTokens` from `@sgx4u/chunk`, which keeps
 * whole blocks and never ends on a heading. Without `maxTokens` the
 * Markdown is returned as it is, with its token count.
 *
 * @throws {RangeError} When `countTokens` returns something other than a non-negative finite number, or the marker does not fit in `maxTokens`.
 */
export function applyTokenBudget(
    markdown: string,
    settings: ConversionSettingsType,
    functionName: string,
): ToMarkdownResultType {
    const countTokens = guardCountTokens(
        settings.countTokens ?? estimateTokenCount,
        functionName,
    );
    if (settings.maxTokens === undefined) {
        return {
            markdown,
            truncated: false,
            omittedBlocks: 0,
            estimatedTokens: countTokens(markdown),
        };
    }

    let result: ToMarkdownResultType;
    try {
        result = truncateMarkdownToTokens({
            markdown,
            maxTokens: settings.maxTokens,
            countTokens,
            ...(settings.truncationMarker === undefined
                ? {}
                : { marker: settings.truncationMarker }),
            ...(settings.minimumCodeLines === undefined
                ? {}
                : { minimumCodeLines: settings.minimumCodeLines }),
        });
    } catch (error) {
        throw renameMarkerError(error, functionName);
    }

    // Without a marker the trimmed text ends in the blank line that
    // separated the blocks, which costs tokens and says nothing.
    const trimmed = result.markdown.trimEnd();
    if (result.truncated && trimmed !== result.markdown) {
        return {
            ...result,
            markdown: trimmed,
            estimatedTokens: countTokens(trimmed),
        };
    }

    return result;
}

function guardCountTokens(
    countTokens: CountTokensType,
    functionName: string,
): CountTokensType {
    return (text) => {
        const tokenCount = countTokens(text);
        if (
            typeof tokenCount !== "number" ||
            !Number.isFinite(tokenCount) ||
            tokenCount < 0
        ) {
            throw new RangeError(
                `${functionName}: expected "countTokens" to return a non-negative finite number, but received ${describeReceived(tokenCount)}.`,
            );
        }

        return tokenCount;
    };
}

/**
 * Words the errors that `truncateMarkdownToTokens` can still raise about
 * the marker, a marker too large for the budget or one that does not
 * return a string, in this package's option names.
 */
function renameMarkerError(error: unknown, functionName: string): unknown {
    const prefix = 'truncateMarkdownToTokens: expected "options.marker" ';
    if (
        (error instanceof RangeError || error instanceof TypeError) &&
        error.message.startsWith(prefix)
    ) {
        const message = `${functionName}: expected "truncationMarker" ${error.message
            .slice(prefix.length)
            .replace('"options.maxTokens"', '"maxTokens"')}`;

        return error instanceof RangeError
            ? new RangeError(message)
            : new TypeError(message);
    }

    return error;
}
