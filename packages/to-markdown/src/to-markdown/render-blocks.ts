import type { HTMLNodeType } from "@sgx4u/string/html-parser";

import { isInlineElementName } from "./element-names.js";
import {
    finalizeInlineText,
    initialInlineState,
    renderInlineContent,
    renderParagraph,
    type HTMLElementNodeType,
    type RenderOptionsType,
} from "./render-inline.js";

/** Converts parsed nodes to Markdown blocks separated by blank lines. */
export function renderDocument(
    nodes: readonly HTMLNodeType[],
    options: RenderOptionsType,
): string {
    return renderBlocks(nodes, options).join("\n\n");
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
): string[] {
    const blocks: string[] = [];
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
            blocks.push(...renderBlockElement(node, options));
        }
    }
    flushParagraph();

    return blocks;
}

function pushText(blocks: string[], text: string): void {
    if (text !== "") {
        blocks.push(text);
    }
}

function renderBlockElement(
    node: HTMLElementNodeType,
    options: RenderOptionsType,
): string[] {
    switch (node.name) {
        case "h1":
        case "h2":
        case "h3":
        case "h4":
        case "h5":
        case "h6": {
            const blocks: string[] = [];
            pushText(blocks, renderHeading(node, options));
            return blocks;
        }
        case "hr":
            return ["---"];
        default:
            // A paragraph, or a container such as `div`, `section`, or a
            // custom element. Lists, quotes, `pre`, `dl`, and tables are
            // containers too until they get their own Markdown form.
            return renderBlocks(node.children, options);
    }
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
