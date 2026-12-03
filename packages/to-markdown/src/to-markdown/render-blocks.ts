import type { HTMLNodeType } from "@sgx4u/string/html-parser";

import { isInlineElementName } from "./element-names.js";
import {
    collectText,
    finalizeInlineText,
    initialInlineState,
    longestRunLength,
    renderInlineContent,
    renderParagraph,
    type HTMLElementNodeType,
    type RenderOptionsType,
} from "./render-inline.js";
import { renderTable } from "./render-table.js";

/** One finished Markdown block. */
interface BlockType {
    text: string;
    /**
     * The marker character when the block is a list. A list item joins a
     * nested list without a blank line, and a list that directly follows
     * another uses the other marker so the two do not merge.
     */
    listMarker?: ListMarkerType;
}

type ListMarkerType = "-" | "*" | "." | ")";

/** Converts parsed nodes to Markdown blocks separated by blank lines. */
export function renderDocument(
    nodes: readonly HTMLNodeType[],
    options: RenderOptionsType,
): string {
    return joinBlocks(renderBlocks(nodes, options));
}

function joinBlocks(blocks: readonly BlockType[]): string {
    return blocks.map((block) => block.text).join("\n\n");
}

/**
 * Renders sibling nodes as blocks.
 *
 * Consecutive text and inline elements form one paragraph. A block
 * element ends it. A dropped element does not, so `a<script></script>b`
 * stays one paragraph.
 */
function renderBlocks(
    nodes: readonly HTMLNodeType[],
    options: RenderOptionsType,
): BlockType[] {
    const blocks: BlockType[] = [];
    let inlineNodes: HTMLNodeType[] = [];

    const flushParagraph = (): void => {
        if (inlineNodes.length === 0) return;
        pushText(blocks, renderParagraph(inlineNodes, options));
        inlineNodes = [];
    };

    for (const node of nodes) {
        if (node.type !== "element" || isInlineElementName(node.name)) {
            inlineNodes.push(node);
        } else if (!options.droppedElementNames.has(node.name)) {
            flushParagraph();
            blocks.push(...renderBlockElement(node, options, blocks.at(-1)));
        }
    }
    flushParagraph();

    return blocks;
}

function pushText(
    blocks: BlockType[],
    text: string,
    listMarker?: ListMarkerType,
): void {
    if (text !== "") {
        blocks.push(listMarker === undefined ? { text } : { text, listMarker });
    }
}

function renderBlockElement(
    node: HTMLElementNodeType,
    options: RenderOptionsType,
    previousBlock: BlockType | undefined,
): BlockType[] {
    const blocks: BlockType[] = [];

    switch (node.name) {
        case "h1":
        case "h2":
        case "h3":
        case "h4":
        case "h5":
        case "h6":
            pushText(blocks, renderHeading(node, options));
            break;
        case "p":
            pushText(blocks, renderParagraph(node.children, options));
            break;
        case "hr":
            pushText(blocks, "---");
            break;
        case "pre":
            pushText(blocks, renderCodeBlock(node, options));
            break;
        case "blockquote":
            pushText(blocks, renderBlockquote(node, options));
            break;
        case "ul":
        case "ol": {
            const marker = chooseListMarker(node.name === "ol", previousBlock);
            pushText(blocks, renderList(node, options, marker), marker);
            break;
        }
        case "dl":
            pushText(blocks, renderDefinitionList(node, options));
            break;
        case "table": {
            const table = renderTable(node, options);
            // Each one is its own paragraph, so words from two places in
            // the table do not run together.
            for (const outsideNode of table.outsideNodes) {
                blocks.push(...renderBlocks([outsideNode], options));
            }
            pushText(blocks, table.markdown);
            break;
        }
        default:
            // A container such as `div`, `section`, or a custom element.
            blocks.push(...renderBlocks(node.children, options));
    }

    return blocks;
}

/**
 * Renders an ATX heading on one line.
 *
 * A `br` becomes a space. A trailing `#` run is escaped, because
 * CommonMark would read it as an optional closing sequence.
 */
function renderHeading(
    node: HTMLElementNodeType,
    options: RenderOptionsType,
): string {
    const raw = renderInlineContent(node.children, options, initialInlineState);
    const text = finalizeInlineText(raw.replaceAll("\n", " ")).replace(
        /(^| )(#+)$/,
        "$1\\$2",
    );
    if (text === "") {
        return "";
    }

    const level = Number(node.name.slice(1));
    return `${"#".repeat(level)} ${text}`;
}

/**
 * Renders `pre` as a fenced code block.
 *
 * The language comes from a `language-x` or `lang-x` class on the only
 * `code` child, or on the `pre`. The fence is longer than any backtick run
 * in the code, so the code cannot close it.
 */
function renderCodeBlock(
    node: HTMLElementNodeType,
    options: RenderOptionsType,
): string {
    let code = collectText(node, options);
    // The HTML parser drops one newline right after `<pre>`.
    if (code.startsWith("\n")) code = code.slice(1);
    code = code.replace(/\n+$/, "");

    const fence = "`".repeat(Math.max(3, longestRunLength(code, "`") + 1));
    const language = readCodeLanguage(node);
    const body = code === "" ? "" : `${code}\n`;
    return `${fence}${language}\n${body}${fence}`;
}

function readCodeLanguage(node: HTMLElementNodeType): string {
    const elementChildren = node.children.filter(
        (child) => child.type !== "text" || child.text.trim() !== "",
    );
    const onlyChild = elementChildren[0];
    const codeElement =
        elementChildren.length === 1 &&
        onlyChild?.type === "element" &&
        onlyChild.name === "code"
            ? onlyChild
            : undefined;

    const language =
        readLanguageClass(codeElement) ?? readLanguageClass(node) ?? "";
    // A backtick in the info string of a backtick fence ends the fence.
    return language.includes("`") ? "" : language;
}

function readLanguageClass(
    node: HTMLElementNodeType | undefined,
): string | undefined {
    const className = node?.attributes.find(
        (attribute) => attribute.name === "class",
    )?.value;

    return className?.match(/(?:^|\s)lang(?:uage)?-(\S+)/)?.[1];
}

function renderBlockquote(
    node: HTMLElementNodeType,
    options: RenderOptionsType,
): string {
    const content = joinBlocks(renderBlocks(node.children, options));
    if (content === "") {
        return "";
    }

    return content
        .split("\n")
        .map((line) => (line === "" ? ">" : `> ${line}`))
        .join("\n");
}

/**
 * Renders `ul` or `ol` with nested content indented under each marker.
 *
 * Content that is not inside an `li`, such as a nested list placed
 * directly in the parent list, joins the item before it. The list is
 * loose (items separated by blank lines) only when an item holds a block
 * after its first that is not a nested list, so it parses the same way it
 * reads.
 */
function renderList(
    node: HTMLElementNodeType,
    options: RenderOptionsType,
    marker: ListMarkerType,
): string {
    const items: { nodes: HTMLNodeType[]; isListItem: boolean }[] = [];
    for (const child of node.children) {
        if (child.type === "element" && child.name === "li") {
            items.push({ nodes: [...child.children], isListItem: true });
        } else {
            const previousItem = items.at(-1);
            if (previousItem === undefined) {
                items.push({ nodes: [child], isListItem: false });
            } else {
                previousItem.nodes.push(child);
            }
        }
    }

    const isOrdered = node.name === "ol";
    const renderedItems = items
        .map((item) => ({
            ...joinListItemBlocks(renderBlocks(item.nodes, options)),
            isListItem: item.isListItem,
        }))
        .filter((item) => item.isListItem || item.text !== "");
    const isLoose = renderedItems.some((item) => item.isLoose);
    // The last number must stay within nine digits to read as a marker.
    const start = isOrdered
        ? Math.min(readListStart(node), 999_999_999 - renderedItems.length + 1)
        : 0;

    return renderedItems
        .map((item, index) =>
            prefixBlock(
                markerSafeText(item.text, marker),
                isOrdered ? `${start + index}${marker}` : marker,
            ),
        )
        .join(isLoose ? "\n\n" : "\n");
}

/**
 * Keeps an item that starts with a rule from reading as one after `- `.
 *
 * `- ---` is a thematic break of its own, not an item holding a rule, so
 * a `-` list writes the rule with asterisks. The other markers do not mix
 * with dashes into a break.
 */
function markerSafeText(text: string, marker: ListMarkerType): string {
    return marker === "-" && /^---(?:\n|$)/.test(text)
        ? `***${text.slice(3)}`
        : text;
}

/**
 * Picks the marker for a list.
 *
 * Two lists of the same kind with only a blank line between them would
 * read as one loose list, so the second uses the other marker.
 */
function chooseListMarker(
    isOrdered: boolean,
    previousBlock: BlockType | undefined,
): ListMarkerType {
    const [first, second] = isOrdered
        ? ([".", ")"] as const)
        : (["-", "*"] as const);

    return previousBlock?.listMarker === first ? second : first;
}

/**
 * Joins the blocks of one list item.
 *
 * A nested list follows the item's text on the next line, as in a tight
 * list. Any other second block is separated by a blank line, which makes
 * the list loose.
 */
function joinListItemBlocks(blocks: readonly BlockType[]): {
    text: string;
    isLoose: boolean;
} {
    let text = "";
    let isLoose = false;
    for (const [index, block] of blocks.entries()) {
        if (index > 0) {
            const isNestedList = block.listMarker !== undefined;
            text += isNestedList ? "\n" : "\n\n";
            isLoose ||= !isNestedList;
        }
        text += block.text;
    }

    return { text, isLoose };
}

/**
 * Reads `start` on an `ol`.
 *
 * CommonMark accepts at most nine digits and no sign, so any other value
 * falls back to 1.
 */
function readListStart(node: HTMLElementNodeType): number {
    const start = node.attributes.find(
        (attribute) => attribute.name === "start",
    )?.value;
    const match = start?.match(/^\s*(\d{1,9})\s*$/);

    return match?.[1] === undefined ? 1 : Number(match[1]);
}

/**
 * Puts `marker` before the first line and indents the rest to line up
 * with the content, which is how CommonMark nests blocks in a list item.
 */
function prefixBlock(text: string, marker: string): string {
    if (text === "") {
        return marker;
    }

    const indentation = " ".repeat(marker.length + 1);
    return text
        .split("\n")
        .map((line, index) => {
            if (index === 0) return `${marker} ${line}`;
            return line === "" ? "" : `${indentation}${line}`;
        })
        .join("\n");
}

/**
 * Renders `dl` as a bold term with each description on a `: ` line.
 *
 * Plain Markdown has no definition list. The `: ` form is the one
 * Pandoc and PHP Markdown Extra read, and it stays readable elsewhere.
 * A `div` that groups terms and descriptions is looked through.
 */
function renderDefinitionList(
    node: HTMLElementNodeType,
    options: RenderOptionsType,
): string {
    const groups: string[][] = [];
    let isAfterDescription = true;

    for (const entry of readDefinitionEntries(node.children)) {
        if (entry.type === "element" && entry.name === "dt") {
            const term = renderTerm(entry, options);
            if (term === "") continue;
            if (isAfterDescription) groups.push([]);
            groups.at(-1)?.push(term);
            isAfterDescription = false;
        } else {
            const description = joinBlocks(
                renderBlocks(
                    entry.type === "element" && entry.name === "dd"
                        ? entry.children
                        : [entry],
                    options,
                ),
            );
            if (description === "") continue;
            if (groups.length === 0) groups.push([]);
            groups.at(-1)?.push(prefixBlock(description, ":"));
            isAfterDescription = true;
        }
    }

    return groups.map((group) => group.join("\n")).join("\n\n");
}

function readDefinitionEntries(nodes: readonly HTMLNodeType[]): HTMLNodeType[] {
    const entries: HTMLNodeType[] = [];
    for (const node of nodes) {
        if (node.type === "element" && node.name === "div") {
            entries.push(...readDefinitionEntries(node.children));
        } else if (
            node.type === "element" ||
            (node.type === "text" && node.text.trim() !== "")
        ) {
            entries.push(node);
        }
    }

    return entries;
}

function renderTerm(
    node: HTMLElementNodeType,
    options: RenderOptionsType,
): string {
    const raw = renderInlineContent(node.children, options, {
        ...initialInlineState,
        isInsideStrong: true,
    });
    const text = finalizeInlineText(raw.replaceAll("\n", " "));

    return text === "" ? "" : `**${text}**`;
}
