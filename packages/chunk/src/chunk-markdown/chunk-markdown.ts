import type {
    ChunkArgumentsType,
    ChunkType,
} from "../chunk-text/chunk-text.type.js";
import type { ResolvedChunkOptionsType } from "../utils/resolve-chunk-options.util.js";
import {
    assertOptionsRecord,
    resolveChunkOptions,
} from "../utils/resolve-chunk-options.util.js";
import {
    isProtectedMarkdownBlock,
    isFenceClosingLine,
    parseMarkdownBlocks,
    readFenceOpening,
    type MarkdownBlockType,
    type MarkdownLineType,
} from "../utils/parse-markdown-blocks.util.js";
import { countLeadingFits } from "../utils/count-leading-fits.util.js";
import {
    contentBudget,
    longestNaturalEnd,
    sentenceOverlapStart,
    splitTextToFit,
} from "../utils/split-text.util.js";
import {
    createTextSegmenters,
    type TextSegmentersType,
} from "../utils/text-segmenters.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { isWhitespaceOnly } from "../utils/is-whitespace-only.util.js";

interface MarkdownPieceType {
    text: string;
    start: number;
    end: number;
    headingPath: readonly string[];
    kind: MarkdownBlockType["kind"];
    reconstructed: boolean;
}

interface ChunkDraftType {
    text: string;
    start: number;
    end: number;
    headingPath: readonly string[];
    reconstructed: boolean;
}

/**
 * Splits Markdown into token-bounded chunks with heading paths.
 *
 * Fenced code, tables, and list items stay whole until that block alone
 * exceeds `maxTokens`. A fence then splits by lines and is reopened. A table
 * splits by rows and repeats its header. `headingPath` is the outline at the
 * start of the chunk.
 *
 * @returns An empty list when `text` is empty or whitespace only.
 * @throws {TypeError} When the options are not an object, `text` is not a string, or `countTokens`, `locale`, or `preset` has the wrong type.
 * @throws {RangeError} When a size is out of range, `locale` is rejected, `countTokens` returns a bad number, or one grapheme exceeds `maxTokens`.
 * @example
 * chunkMarkdown({ text: "# Guide\n\nHello.\n", maxTokens: 40, overlapTokens: 0 })[0]
 *     ?.headingPath;
 * // ["Guide"]
 */
export function chunkMarkdown(
    chunkMarkdownArguments: ChunkArgumentsType,
): ChunkType[] {
    assertOptionsRecord(chunkMarkdownArguments, "options", "chunkMarkdown");
    const resolved = resolveChunkOptions(
        undefined,
        chunkMarkdownArguments,
        "chunkMarkdown",
        "options",
    );
    return chunkMarkdownWithOptions(chunkMarkdownArguments.text, resolved);
}

/**
 * Splits `markdown` with options that were already validated.
 *
 * `createChunker` calls this after merging factory defaults.
 */
export function chunkMarkdownWithOptions(
    markdown: string,
    resolved: ResolvedChunkOptionsType,
): ChunkType[] {
    if (typeof markdown !== "string") {
        throw new TypeError(
            formatExpectedError(
                resolved.functionName,
                `${resolved.optionPrefix}.text`,
                "a string",
                markdown,
            ),
        );
    }
    if (isWhitespaceOnly(markdown)) return [];

    const tokenCount = resolved.countTokens(markdown);
    if (tokenCount <= resolved.maxTokens) {
        const blocks = parseMarkdownBlocks(markdown);
        return [
            {
                text: markdown,
                index: 0,
                start: 0,
                end: markdown.length,
                tokenCount,
                headingPath: [...(blocks[0]?.headingPath ?? [])],
            },
        ];
    }

    const blocks = parseMarkdownBlocks(markdown);
    const segmenters = createTextSegmenters(resolved.locale);
    const pieces = blocks.flatMap((block) =>
        expandBlock(markdown, block, resolved, segmenters),
    );
    const packed = packPieces(pieces, markdown, resolved, segmenters);
    const drafts = packed.map((group) => materialize(group, markdown));
    const overlapped = applyMarkdownOverlap(
        markdown,
        drafts,
        blocks,
        resolved,
        segmenters.sentence,
    );

    return overlapped.map((draft, index) => ({
        text: draft.text,
        index,
        start: draft.start,
        end: draft.end,
        tokenCount: resolved.countTokens(draft.text),
        headingPath: [...draft.headingPath],
    }));
}

function expandBlock(
    markdown: string,
    block: MarkdownBlockType,
    resolved: ResolvedChunkOptionsType,
    segmenters: TextSegmentersType,
): MarkdownPieceType[] {
    const slice = markdown.slice(block.start, block.end);
    if (resolved.countTokens(slice) <= resolved.maxTokens) {
        return [
            exactPiece(markdown, block, block.start, block.end, block.kind),
        ];
    }
    if (block.kind === "code-fence") {
        return expandFence(markdown, block, resolved, segmenters);
    }
    if (block.kind === "table") {
        return expandTable(markdown, block, resolved, segmenters);
    }
    if (block.kind === "list-item" || block.kind === "blockquote") {
        const carved = expandCarvedFences(
            markdown,
            block,
            resolved,
            segmenters,
        );
        if (carved !== undefined) return carved;
    }
    return plainPieces(
        markdown,
        block,
        block.start,
        block.end,
        block.kind,
        resolved,
        segmenters,
    );
}

function expandFence(
    markdown: string,
    block: Extract<MarkdownBlockType, { kind: "code-fence" }>,
    resolved: ResolvedChunkOptionsType,
    segmenters: TextSegmentersType,
): MarkdownPieceType[] {
    const interior = fenceInteriorLines(block);
    if (interior.length === 0) {
        return plainPieces(
            markdown,
            block,
            block.start,
            block.end,
            block.kind,
            resolved,
            segmenters,
        );
    }

    const pieces: MarkdownPieceType[] = [];
    let lineIndex = 0;
    while (lineIndex < interior.length) {
        const fromLine = interior[lineIndex] as MarkdownLineType;
        const isFirst = pieces.length === 0;
        const fitCount = countLeadingFits(
            interior.length - lineIndex,
            (offset) => {
                const endIndex = lineIndex + offset;
                const toLine = interior[endIndex] as MarkdownLineType;
                const candidate = buildFencePiece(
                    markdown,
                    block,
                    fromLine,
                    toLine,
                    isFirst,
                    endIndex === interior.length - 1,
                );
                return (
                    resolved.countTokens(candidate.text) <= resolved.maxTokens
                );
            },
        );
        const bestIndex = lineIndex + fitCount - 1;

        if (bestIndex < lineIndex) {
            const isLast = lineIndex === interior.length - 1;
            pieces.push(
                ...plainPieces(
                    markdown,
                    block,
                    isFirst ? block.start : fromLine.start,
                    isLast ? block.end : fromLine.end,
                    block.kind,
                    resolved,
                    segmenters,
                ),
            );
            lineIndex += 1;
            continue;
        }

        const toLine = interior[bestIndex] as MarkdownLineType;
        pieces.push(
            buildFencePiece(
                markdown,
                block,
                fromLine,
                toLine,
                isFirst,
                bestIndex === interior.length - 1,
            ),
        );
        lineIndex = bestIndex + 1;
    }

    return pieces;
}

function expandTable(
    markdown: string,
    block: Extract<MarkdownBlockType, { kind: "table" }>,
    resolved: ResolvedChunkOptionsType,
    segmenters: TextSegmentersType,
): MarkdownPieceType[] {
    const bodyRows = block.lineSpans.slice(2);
    if (bodyRows.length === 0) {
        return plainPieces(
            markdown,
            block,
            block.start,
            block.end,
            block.kind,
            resolved,
            segmenters,
        );
    }

    const pieces: MarkdownPieceType[] = [];
    let rowIndex = 0;
    while (rowIndex < bodyRows.length) {
        const fromRow = bodyRows[rowIndex] as MarkdownLineType;
        const isFirst = pieces.length === 0;
        const fitCount = countLeadingFits(
            bodyRows.length - rowIndex,
            (offset) => {
                const endIndex = rowIndex + offset;
                const toRow = bodyRows[endIndex] as MarkdownLineType;
                const candidate = buildTablePiece(
                    markdown,
                    block,
                    fromRow,
                    toRow,
                    isFirst,
                    endIndex === bodyRows.length - 1,
                );
                return (
                    resolved.countTokens(candidate.text) <= resolved.maxTokens
                );
            },
        );
        const bestIndex = rowIndex + fitCount - 1;

        if (bestIndex < rowIndex) {
            const isLast = rowIndex === bodyRows.length - 1;
            pieces.push(
                ...plainPieces(
                    markdown,
                    block,
                    isFirst ? block.start : fromRow.start,
                    isLast ? block.end : fromRow.end,
                    "paragraph",
                    resolved,
                    segmenters,
                ),
            );
            rowIndex += 1;
            continue;
        }

        const toRow = bodyRows[bestIndex] as MarkdownLineType;
        pieces.push(
            buildTablePiece(
                markdown,
                block,
                fromRow,
                toRow,
                isFirst,
                bestIndex === bodyRows.length - 1,
            ),
        );
        rowIndex = bestIndex + 1;
    }

    return pieces;
}

function expandCarvedFences(
    markdown: string,
    block: MarkdownBlockType,
    resolved: ResolvedChunkOptionsType,
    segmenters: TextSegmentersType,
): MarkdownPieceType[] | undefined {
    const regions = carveFenceRegions(block);
    if (regions === undefined) return undefined;

    const pieces: MarkdownPieceType[] = [];
    for (const region of regions) {
        if (region.kind === "text") {
            pieces.push(
                ...plainPieces(
                    markdown,
                    block,
                    region.start,
                    region.end,
                    block.kind,
                    resolved,
                    segmenters,
                ),
            );
            continue;
        }
        const fenceBlock: Extract<MarkdownBlockType, { kind: "code-fence" }> = {
            kind: "code-fence",
            start: region.start,
            end: region.end,
            lineSpans: region.lineSpans,
            headingPath: block.headingPath,
            fenceMarker: region.marker,
            fenceRemainder: region.remainder,
            hasClosingFence: region.hasClosingFence,
        };
        const slice = markdown.slice(region.start, region.end);
        if (resolved.countTokens(slice) <= resolved.maxTokens) {
            pieces.push(
                exactPiece(
                    markdown,
                    block,
                    region.start,
                    region.end,
                    "code-fence",
                ),
            );
            continue;
        }
        pieces.push(...expandFence(markdown, fenceBlock, resolved, segmenters));
    }
    return pieces;
}

function plainPieces(
    markdown: string,
    block: MarkdownBlockType,
    start: number,
    end: number,
    kind: MarkdownBlockType["kind"],
    resolved: ResolvedChunkOptionsType,
    segmenters: TextSegmentersType,
): MarkdownPieceType[] {
    const spans = splitTextToFit({
        text: markdown,
        start,
        end,
        maxTokens: resolved.maxTokens,
        countTokens: resolved.countTokens,
        segmenters,
        functionName: resolved.functionName,
        optionPrefix: resolved.optionPrefix,
    });
    return spans.map((span, index) =>
        exactPiece(
            markdown,
            block,
            span.start,
            span.end,
            kind === "heading" && index > 0 ? "paragraph" : kind,
        ),
    );
}

function exactPiece(
    markdown: string,
    block: MarkdownBlockType,
    start: number,
    end: number,
    kind: MarkdownBlockType["kind"],
): MarkdownPieceType {
    return {
        text: markdown.slice(start, end),
        start,
        end,
        headingPath: block.headingPath,
        kind,
        reconstructed: false,
    };
}

function buildFencePiece(
    markdown: string,
    block: Extract<MarkdownBlockType, { kind: "code-fence" }>,
    fromLine: MarkdownLineType,
    toLine: MarkdownLineType,
    isFirst: boolean,
    isLast: boolean,
): MarkdownPieceType {
    const start = isFirst ? block.start : fromLine.start;
    const end = isLast ? block.end : toLine.end;
    const source = markdown.slice(start, end);
    let text = "";
    if (!isFirst) text += `${block.fenceMarker}${block.fenceRemainder}\n`;
    text += source;
    if (!isLast) {
        text += source.endsWith("\n")
            ? `${block.fenceMarker}\n`
            : `\n${block.fenceMarker}\n`;
    }
    return {
        text,
        start,
        end,
        headingPath: block.headingPath,
        kind: "code-fence",
        reconstructed: text !== source,
    };
}

function buildTablePiece(
    markdown: string,
    block: Extract<MarkdownBlockType, { kind: "table" }>,
    fromRow: MarkdownLineType,
    toRow: MarkdownLineType,
    isFirst: boolean,
    isLast: boolean,
): MarkdownPieceType {
    const header = block.lineSpans[0];
    const separator = block.lineSpans[1];
    const start = isFirst ? block.start : fromRow.start;
    const end = isLast ? block.end : toRow.end;
    const source = markdown.slice(start, end);
    let text = source;
    if (!isFirst && header !== undefined && separator !== undefined) {
        text =
            markdown.slice(header.start, separator.end) +
            markdown.slice(fromRow.start, end);
    }
    return {
        text,
        start,
        end,
        headingPath: block.headingPath,
        kind: "table",
        reconstructed: text !== source,
    };
}

function fenceInteriorLines(
    block: Extract<MarkdownBlockType, { kind: "code-fence" }>,
): MarkdownLineType[] {
    const end = block.hasClosingFence
        ? block.lineSpans.length - 1
        : block.lineSpans.length;
    return block.lineSpans.slice(1, end);
}

interface FenceRegionType {
    kind: "fence";
    start: number;
    end: number;
    marker: string;
    remainder: string;
    hasClosingFence: boolean;
    lineSpans: MarkdownLineType[];
}

interface TextRegionType {
    kind: "text";
    start: number;
    end: number;
}

function carveFenceRegions(
    block: MarkdownBlockType,
): (FenceRegionType | TextRegionType)[] | undefined {
    const regions: (FenceRegionType | TextRegionType)[] = [];
    let foundFence = false;
    let cursor = block.start;
    let index = 0;

    while (index < block.lineSpans.length) {
        const line = block.lineSpans[index] as MarkdownLineType;
        const opening = readFenceOpening(line.text);
        if (opening === undefined) {
            index += 1;
            continue;
        }
        foundFence = true;
        if (line.start > cursor) {
            regions.push({ kind: "text", start: cursor, end: line.start });
        }
        let endIndex = index + 1;
        let hasClosingFence = false;
        while (endIndex < block.lineSpans.length) {
            const candidate = block.lineSpans[endIndex];
            if (
                candidate !== undefined &&
                isFenceClosingLine(candidate.text, opening.marker)
            ) {
                hasClosingFence = true;
                endIndex += 1;
                break;
            }
            endIndex += 1;
        }
        const regionEnd =
            endIndex >= block.lineSpans.length
                ? block.end
                : (block.lineSpans[endIndex - 1]?.end ?? line.end);
        regions.push({
            kind: "fence",
            start: line.start,
            end: regionEnd,
            marker: opening.marker,
            remainder: opening.remainder,
            hasClosingFence,
            lineSpans: [...block.lineSpans.slice(index, endIndex)],
        });
        cursor = regionEnd;
        index = endIndex;
    }

    if (!foundFence) return undefined;
    if (cursor < block.end) {
        regions.push({ kind: "text", start: cursor, end: block.end });
    }
    return regions;
}

function packPieces(
    pieces: readonly MarkdownPieceType[],
    markdown: string,
    resolved: ResolvedChunkOptionsType,
    segmenters: TextSegmentersType,
): MarkdownPieceType[][] {
    const pending = [...pieces];
    const chunks: MarkdownPieceType[][] = [];

    while (pending.length > 0) {
        const current: MarkdownPieceType[] = [];
        const budget = contentBudget(
            chunks.length,
            resolved.maxTokens,
            resolved.overlapTokens,
        );
        while (pending.length > 0) {
            packFittingSafePieces(current, pending, resolved, budget);
            if (pending.length === 0) break;

            const next = pending[0] as MarkdownPieceType;
            const leading = joinPieceText(current);
            const fitsWhole =
                current.length === 0 ||
                resolved.countTokens(leading + next.text) <= budget;

            if (
                fitsWhole &&
                next.kind === "heading" &&
                current.some((piece) => piece.kind !== "heading")
            ) {
                const run = consecutiveHeadings(pending);
                const content = pending[run.length];
                const headingText = joinPieceText(run);
                if (content === undefined) {
                    if (resolved.countTokens(leading + headingText) <= budget) {
                        current.push(...run);
                        pending.splice(0, run.length);
                    }
                    break;
                }
                if (
                    resolved.countTokens(
                        leading + headingText + content.text,
                    ) <= budget
                ) {
                    current.push(next);
                    pending.shift();
                    continue;
                }
                const prefix = takePrefix(
                    content,
                    leading + headingText,
                    markdown,
                    resolved,
                    segmenters,
                    budget,
                );
                if (prefix === undefined) break;
                current.push(...run);
                pending.splice(0, run.length);
                current.push(prefix.prefix);
                pending.shift();
                if (prefix.rest !== undefined) pending.unshift(prefix.rest);
                break;
            }

            const prefix = takePrefix(
                next,
                leading,
                markdown,
                resolved,
                segmenters,
                budget,
            );
            if (prefix !== undefined) {
                current.push(prefix.prefix);
                pending.shift();
                if (prefix.rest !== undefined) pending.unshift(prefix.rest);
            }
            break;
        }

        if (current.length === 0) {
            const forced = pending.shift() as MarkdownPieceType;
            current.push(forced);
        }
        chunks.push(current);
    }

    return chunks;
}

/**
 * Adds the longest prefix of pending pieces that can be packed without the
 * heading-at-end rule, using a bisection so a large budget does not re-join
 * and re-count a growing prefix once per piece.
 *
 * Headings that follow other content stay in `pending` for the heading rule.
 */
function packFittingSafePieces(
    current: MarkdownPieceType[],
    pending: MarkdownPieceType[],
    resolved: ResolvedChunkOptionsType,
    budget: number,
): number {
    const safeCount = countSafePackPieces(current, pending);
    if (safeCount === 0) return 0;

    const leading = joinPieceText(current);
    const fitCount = countLeadingFits(safeCount, (index) => {
        if (current.length === 0 && index === 0) return true;
        return (
            resolved.countTokens(
                leading + joinPieceText(pending.slice(0, index + 1)),
            ) <= budget
        );
    });
    if (fitCount > 0) current.push(...pending.splice(0, fitCount));
    return fitCount;
}

function countSafePackPieces(
    current: readonly MarkdownPieceType[],
    pending: readonly MarkdownPieceType[],
): number {
    let hasContent = current.some((piece) => piece.kind !== "heading");
    let count = 0;
    for (const piece of pending) {
        if (piece.kind === "heading" && hasContent) break;
        if (piece.kind !== "heading") hasContent = true;
        count += 1;
    }
    return count;
}

function consecutiveHeadings(
    pending: readonly MarkdownPieceType[],
): MarkdownPieceType[] {
    const headings: MarkdownPieceType[] = [];
    for (const piece of pending) {
        if (piece.kind !== "heading") break;
        headings.push(piece);
    }
    return headings;
}

function takePrefix(
    piece: MarkdownPieceType,
    leadingText: string,
    markdown: string,
    resolved: ResolvedChunkOptionsType,
    segmenters: TextSegmentersType,
    budget: number,
): { prefix: MarkdownPieceType; rest?: MarkdownPieceType } | undefined {
    // A protected piece already fits `maxTokens` on its own, so it waits for
    // the next chunk instead of being cut as plain text to fill this one.
    if (piece.reconstructed || isProtectedMarkdownBlock(piece)) {
        return undefined;
    }
    const end = longestNaturalEnd({
        text: markdown,
        start: piece.start,
        end: piece.end,
        fits: (endOffset) =>
            resolved.countTokens(
                leadingText + markdown.slice(piece.start, endOffset),
            ) <= budget,
        segmenters,
    });
    if (end === undefined || end <= piece.start) return undefined;

    const prefix: MarkdownPieceType = {
        ...piece,
        end,
        text: markdown.slice(piece.start, end),
        reconstructed: false,
    };
    if (end >= piece.end) return { prefix };
    return {
        prefix,
        rest: {
            ...piece,
            start: end,
            text: markdown.slice(end, piece.end),
            kind: piece.kind === "heading" ? "paragraph" : piece.kind,
            reconstructed: false,
        },
    };
}

function materialize(
    pieces: readonly MarkdownPieceType[],
    markdown: string,
): ChunkDraftType {
    const first = pieces[0] as MarkdownPieceType;
    const last = pieces[pieces.length - 1] as MarkdownPieceType;
    const text = joinPieceText(pieces);
    const source = markdown.slice(first.start, last.end);
    return {
        text,
        start: first.start,
        end: last.end,
        headingPath: first.headingPath,
        reconstructed:
            pieces.some((piece) => piece.reconstructed) || text !== source,
    };
}

function applyMarkdownOverlap(
    markdown: string,
    drafts: readonly ChunkDraftType[],
    blocks: readonly MarkdownBlockType[],
    resolved: ResolvedChunkOptionsType,
    sentenceSegmenter: Intl.Segmenter,
): ChunkDraftType[] {
    const first = drafts[0];
    if (
        resolved.overlapTokens === 0 ||
        drafts.length < 2 ||
        first === undefined
    ) {
        return [...drafts];
    }

    const overlapped: ChunkDraftType[] = [first];
    for (let index = 1; index < drafts.length; index++) {
        const current = drafts[index] as ChunkDraftType;
        const previous = drafts[index - 1] as ChunkDraftType;
        if (current.reconstructed || previous.reconstructed) {
            overlapped.push(current);
            continue;
        }
        const start = sentenceOverlapStart({
            text: markdown,
            rangeStart: previous.start,
            contentStart: current.start,
            contentEnd: current.end,
            overlapTokens: resolved.overlapTokens,
            maxTokens: resolved.maxTokens,
            countTokens: resolved.countTokens,
            sentenceSegmenter,
            acceptBoundary: (boundary) =>
                !cutsProtectedBlock(boundary, current.start, blocks),
        });
        if (start === current.start) {
            overlapped.push(current);
            continue;
        }
        overlapped.push({
            ...current,
            start,
            text: markdown.slice(start, current.end),
            reconstructed: false,
        });
    }
    return overlapped;
}

function cutsProtectedBlock(
    boundary: number,
    contentStart: number,
    blocks: readonly MarkdownBlockType[],
): boolean {
    for (const block of blocks) {
        if (!isProtectedMarkdownBlock(block)) continue;
        const overlaps = boundary < block.end && contentStart > block.start;
        if (!overlaps) continue;
        const coversBlock =
            boundary <= block.start && contentStart >= block.end;
        if (!coversBlock) return true;
    }
    return false;
}

function joinPieceText(pieces: readonly MarkdownPieceType[]): string {
    let text = "";
    for (const piece of pieces) text += piece.text;
    return text;
}
