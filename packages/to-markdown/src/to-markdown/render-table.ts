import type { HTMLNodeType } from "@sgx4u/string/html-parser";

import {
    initialInlineState,
    readAttribute,
    renderInlineContent,
    type HTMLElementNodeType,
    type RenderOptionsType,
} from "./render-inline.js";

type AlignmentType = "left" | "right" | "center";

interface CellType {
    nodes: readonly HTMLNodeType[];
    columnSpan: number;
    rowSpan: number;
    alignment: AlignmentType | undefined;
}

interface RowType {
    cells: CellType[];
    /** Rows share a section when a `rowspan` may reach from one to the other. */
    sectionId: number;
}

/** A cell, or `undefined` for a slot that a span of another cell covers. */
type SlotType = CellType | undefined;

/** The HTML limits for `colspan` and `rowspan`. */
const maximumColumnSpan = 1000;
const maximumRowSpan = 65_534;

/**
 * Spans are honored only while the grid has at most this many slots per
 * cell in the HTML, plus a fixed allowance, so `<td colspan=1000>` repeated
 * cannot make the output thousands of times larger than the input.
 */
const slotsPerCellLimit = 4;
const slotAllowance = 64;

/**
 * What {@link renderTable} found: the table as Markdown, and the nodes that
 * HTML allows inside a table but that are not cells, such as a `caption`
 * or stray text. The caller renders those as blocks before the table,
 * which is where a browser puts them.
 */
export interface RenderedTableType {
    markdown: string;
    outsideNodes: HTMLNodeType[];
}

/**
 * Renders a `table` as a GFM pipe table.
 *
 * The first row is the header, because GFM requires one: that is the first
 * row of `thead` when there is one, otherwise the first row. Every cell
 * is one line of inline Markdown, so block content in a cell is flattened
 * into it with spaces between the blocks.
 */
export function renderTable(
    table: HTMLElementNodeType,
    options: RenderOptionsType,
): RenderedTableType {
    const { rows, outsideNodes } = collectRows(table);
    const slots = placeCells(rows);
    const texts = slots.map((line) =>
        line.map((cell) =>
            cell === undefined ? "" : renderCell(cell, options),
        ),
    );
    if (!texts.some((line) => line.some((text) => text !== ""))) {
        return { markdown: "", outsideNodes };
    }

    let width = 0;
    for (const line of texts) width = Math.max(width, line.length);

    const alignments: (AlignmentType | undefined)[] = Array.from({
        length: width,
    });
    for (const line of slots) {
        for (const [column, cell] of line.entries()) {
            alignments[column] ??= cell?.alignment;
        }
    }
    const [header = [], ...body] = texts;
    const lines = [
        formatRow(padRow(header, width)),
        formatRow(
            alignments.map((alignment) => delimiters[alignment ?? "none"]),
        ),
        ...body.map((line) => formatRow(trimEmptyEnd(line))),
    ];

    return { markdown: lines.join("\n"), outsideNodes };
}

const delimiters = {
    none: "---",
    left: ":--",
    right: "--:",
    center: ":-:",
} as const;

/**
 * Reads the rows of a table in display order: `thead`, then the body, then
 * `tfoot`.
 *
 * The tolerant parser does not close `caption` or `colgroup` when a row
 * starts, so rows are also looked for inside them. Cells written directly
 * in a table or section, without a `tr`, form a row of their own.
 */
function collectRows(table: HTMLElementNodeType): {
    rows: RowType[];
    outsideNodes: HTMLNodeType[];
} {
    const headRows: RowType[] = [];
    const bodyRows: RowType[] = [];
    const footRows: RowType[] = [];
    const outsideNodes: HTMLNodeType[] = [];
    let sectionCount = 0;

    const visit = (
        nodes: readonly HTMLNodeType[],
        rows: RowType[],
        sectionId: number | undefined,
    ): void => {
        let pendingCells: CellType[] = [];
        const flushPendingCells = (): void => {
            if (pendingCells.length > 0) {
                rows.push({
                    cells: pendingCells,
                    sectionId: sectionId ?? sectionCount,
                });
                pendingCells = [];
            }
        };

        for (const node of nodes) {
            if (node.type === "comment") continue;
            if (node.type === "text") {
                if (node.text.trim() !== "") outsideNodes.push(node);
                continue;
            }

            switch (node.name) {
                case "td":
                case "th":
                    pendingCells.push(readCell(node));
                    break;
                case "tr": {
                    flushPendingCells();
                    const cells: CellType[] = [];
                    for (const child of node.children) {
                        if (
                            child.type === "element" &&
                            isCellName(child.name)
                        ) {
                            cells.push(readCell(child));
                        } else if (
                            child.type !== "comment" &&
                            (child.type !== "text" || child.text.trim() !== "")
                        ) {
                            outsideNodes.push(child);
                        }
                    }
                    rows.push({ cells, sectionId: sectionId ?? sectionCount });
                    break;
                }
                case "thead":
                case "tbody":
                case "tfoot":
                    flushPendingCells();
                    sectionCount += 1;
                    visit(
                        node.children,
                        node.name === "thead"
                            ? headRows
                            : node.name === "tfoot"
                              ? footRows
                              : bodyRows,
                        sectionCount,
                    );
                    sectionCount += 1;
                    break;
                case "caption": {
                    flushPendingCells();
                    const captionChildren = node.children.filter(
                        (child) =>
                            child.type !== "element" ||
                            !isTableStructureName(child.name),
                    );
                    if (captionChildren.length > 0) {
                        outsideNodes.push({
                            ...node,
                            children: captionChildren,
                        });
                    }
                    visit(
                        node.children.filter(
                            (child) =>
                                child.type === "element" &&
                                isTableStructureName(child.name),
                        ),
                        rows,
                        sectionId,
                    );
                    break;
                }
                case "colgroup":
                    flushPendingCells();
                    visit(node.children, rows, sectionId);
                    break;
                case "col":
                    break;
                default:
                    flushPendingCells();
                    outsideNodes.push(node);
            }
        }
        flushPendingCells();
    };

    visit(table.children, bodyRows, undefined);

    return { rows: [...headRows, ...bodyRows, ...footRows], outsideNodes };
}

/**
 * Lays the cells on a grid, one array of slots per row.
 *
 * A cell with `colspan` is followed by empty slots, and a cell with
 * `rowspan` leaves empty slots in the rows below, so every cell keeps its
 * column. If that would add more slots than the limit, the spans are
 * ignored and each cell takes one slot.
 */
function placeCells(rows: readonly RowType[]): SlotType[][] {
    const cellCount = rows.reduce((count, row) => count + row.cells.length, 0);
    const placedWithSpans = placeWithSpans(
        rows,
        cellCount * slotsPerCellLimit + slotAllowance,
    );
    const placed =
        placedWithSpans ??
        rows.map((row) =>
            row.cells.map((cell): SlotType => ({
                ...cell,
                columnSpan: 1,
                rowSpan: 1,
            })),
        );

    return placed.filter((line) => line.length > 0);
}

/**
 * Renders a cell as one line.
 *
 * Block content, `br`, and newlines become spaces. Every `|` is escaped,
 * inside code spans and link destinations too, which is how GFM keeps a
 * pipe from ending the cell.
 */
function renderCell(cell: CellType, options: RenderOptionsType): string {
    return renderInlineContent(cell.nodes, options, initialInlineState)
        .replace(/[ \n]+/g, " ")
        .trim()
        .replaceAll("|", "\\|");
}

function formatRow(texts: readonly string[]): string {
    return `| ${texts.join(" | ")} |`;
}

function padRow(texts: readonly string[], width: number): string[] {
    return [
        ...texts,
        ...Array.from({ length: width - texts.length }, () => ""),
    ];
}

/** A row may have fewer cells than the header, and GFM fills them in. */
function trimEmptyEnd(texts: readonly string[]): string[] {
    let end = texts.length;
    while (end > 1 && texts[end - 1] === "") end -= 1;

    return texts.slice(0, end);
}

function readCell(node: HTMLElementNodeType): CellType {
    return {
        nodes: node.children,
        columnSpan: readSpan(node, "colspan", maximumColumnSpan) || 1,
        // A `rowspan` of 0 reaches the end of its section.
        rowSpan: readSpan(node, "rowspan", maximumRowSpan) || maximumRowSpan,
        alignment: readAlignment(node),
    };
}

function isTableStructureName(name: string): boolean {
    return (
        isCellName(name) ||
        name === "tr" ||
        name === "thead" ||
        name === "tbody" ||
        name === "tfoot" ||
        name === "colgroup" ||
        name === "col"
    );
}

function isCellName(name: string): boolean {
    return name === "td" || name === "th";
}

function placeWithSpans(
    rows: readonly RowType[],
    slotLimit: number,
): SlotType[][] | undefined {
    const placed: SlotType[][] = [];
    // The row index before which a column is still covered by a `rowspan`.
    const coveredUntil = new Map<number, number>();
    let slotCount = 0;
    let previousSectionId: number | undefined;

    for (const [rowIndex, row] of rows.entries()) {
        if (row.sectionId !== previousSectionId) {
            coveredUntil.clear();
            previousSectionId = row.sectionId;
        }

        const line: SlotType[] = [];
        for (const cell of row.cells) {
            while ((coveredUntil.get(line.length) ?? 0) > rowIndex) {
                line.push(undefined);
                slotCount += 1;
            }

            const column = line.length;
            line.push(cell);
            for (let offset = 0; offset < cell.columnSpan; offset += 1) {
                if (offset > 0) line.push(undefined);
                coveredUntil.set(column + offset, rowIndex + cell.rowSpan);
            }
            slotCount += cell.columnSpan;
            if (slotCount > slotLimit) return undefined;
        }
        placed.push(line);
    }

    return placed;
}

/**
 * Reads a span as HTML does: a leading `+` and trailing text are allowed,
 * and a missing or negative value is 1. Returns 0 for an explicit 0.
 */
function readSpan(
    node: HTMLElementNodeType,
    name: string,
    maximum: number,
): number {
    const match = readAttribute(node, name)?.match(/^[\t\n\f\r ]*\+?(\d+)/);

    return match?.[1] === undefined ? 1 : Math.min(Number(match[1]), maximum);
}

/** Reads `text-align` from `style`, which wins over the `align` attribute. */
function readAlignment(node: HTMLElementNodeType): AlignmentType | undefined {
    let alignment: AlignmentType | undefined;
    for (const match of (readAttribute(node, "style") ?? "").matchAll(
        /(?:^|;)\s*text-align\s*:\s*([a-z]+)\s*(?:!\s*important\s*)?(?=;|$)/gi,
    )) {
        const value = match[1]?.toLowerCase();
        if (value === "left" || value === "right" || value === "center") {
            alignment = value;
        }
    }
    if (alignment !== undefined) return alignment;

    const legacy = readAttribute(node, "align")?.trim().toLowerCase();
    if (legacy === "left" || legacy === "right" || legacy === "center") {
        return legacy;
    }

    return legacy === "middle" ? "center" : undefined;
}
