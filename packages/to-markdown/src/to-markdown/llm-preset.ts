import type { HTMLNodeType } from "@sgx4u/string/html-parser";

import { readAttribute, type HTMLElementNodeType } from "./render-inline.js";

/**
 * Elements the `llm` preset removes with their content, on top of the ones
 * that are always removed: page chrome and controls that only get in the
 * way of reading. `header` and `footer` are handled separately.
 */
export const llmDroppedElementNames: readonly string[] = [
    "nav",
    "aside",
    "form",
    "button",
    "dialog",
];

/** ARIA landmark roles for page chrome. */
const droppedRoles: ReadonlySet<string> = new Set([
    "navigation",
    "banner",
    "contentinfo",
    "complementary",
]);

/**
 * A `header` or `footer` inside one of these titles, closes, or credits a
 * section, a quote, or a figure instead of the page, so it holds content.
 */
const contentScopeElementNames: ReadonlySet<string> = new Set([
    "article",
    "aside",
    "blockquote",
    "figure",
    "main",
    "nav",
    "section",
]);

/**
 * Removes what the `llm` preset leaves out of a parsed tree.
 *
 * Besides the names in `droppedElementNames`, it removes elements with the
 * `hidden` attribute, `aria-hidden="true"`, or a landmark role for page
 * chrome, and the page-level `header` and `footer`. It removes empty
 * links, empty list items, and 1×1 images, keeps the text of a link that does not go
 * anywhere, and keeps only the alt text of an inline `data:` image.
 * The result shares unchanged nodes with the input.
 */
export function applyLLMPreset(
    nodes: readonly HTMLNodeType[],
    droppedElementNames: ReadonlySet<string>,
): HTMLNodeType[] {
    return pruneNodes(nodes, droppedElementNames, false);
}

function pruneNodes(
    nodes: readonly HTMLNodeType[],
    droppedElementNames: ReadonlySet<string>,
    isInsideContentScope: boolean,
): HTMLNodeType[] {
    const pruned: HTMLNodeType[] = [];
    for (const node of nodes) {
        if (node.type !== "element") {
            pruned.push(node);
            continue;
        }
        if (isDropped(node, droppedElementNames, isInsideContentScope)) {
            continue;
        }

        const children = pruneNodes(
            node.children,
            droppedElementNames,
            isInsideContentScope || contentScopeElementNames.has(node.name),
        );
        const prunedNode = { ...node, children };
        if (node.name === "img") {
            const image = pruneImage(prunedNode);
            if (image !== undefined) pruned.push(image);
        } else if (node.name === "a") {
            const link = pruneLink(prunedNode);
            if (link !== undefined) pruned.push(link);
        } else if (node.name === "li" && !hasVisibleContent(children)) {
            // An item that held only dropped content would be a bare marker.
            continue;
        } else {
            pruned.push(prunedNode);
        }
    }

    return pruned;
}

function isDropped(
    node: HTMLElementNodeType,
    droppedElementNames: ReadonlySet<string>,
    isInsideContentScope: boolean,
): boolean {
    if (droppedElementNames.has(node.name)) return true;
    if (
        !isInsideContentScope &&
        (node.name === "header" || node.name === "footer")
    ) {
        return true;
    }
    if (node.attributes.some((attribute) => attribute.name === "hidden")) {
        return true;
    }
    if (readAttribute(node, "aria-hidden")?.trim().toLowerCase() === "true") {
        return true;
    }

    return (readAttribute(node, "role") ?? "")
        .toLowerCase()
        .split(/\s+/)
        .some((role) => droppedRoles.has(role));
}

/** A tracking pixel is dropped, and a `data:` source is left out. */
function pruneImage(
    node: HTMLElementNodeType,
): HTMLElementNodeType | undefined {
    if (
        readPixelSize(node, "width") <= 1 &&
        readPixelSize(node, "height") <= 1
    ) {
        return undefined;
    }

    return isUnreadableURL(readAttribute(node, "src"), dataSchemes)
        ? withoutAttribute(node, "src")
        : node;
}

/** A link is dropped when it shows nothing, and unwrapped when it goes nowhere. */
function pruneLink(node: HTMLElementNodeType): HTMLElementNodeType | undefined {
    if (!hasVisibleContent(node.children)) {
        return undefined;
    }

    return isUnreadableURL(readAttribute(node, "href"), linkSchemes)
        ? withoutAttribute(node, "href")
        : node;
}

const linkSchemes = /^(?:javascript|vbscript|data):/i;
const dataSchemes = /^data:/i;

/**
 * Tells whether a URL has a scheme that is code or inline data.
 *
 * Browsers ignore leading control characters and spaces, and tabs and
 * newlines anywhere, so `java\tscript:` is still `javascript:`.
 */
function isUnreadableURL(value: string | undefined, schemes: RegExp): boolean {
    return schemes.test(
        (value ?? "").replace(/[\t\n\r]/g, "").replace(/^[\0-\x20]+/, ""),
    );
}

function withoutAttribute(
    node: HTMLElementNodeType,
    name: string,
): HTMLElementNodeType {
    return {
        ...node,
        attributes: node.attributes.filter(
            (attribute) => attribute.name !== name,
        ),
    };
}

/**
 * Tells whether nodes hold text or an image that shows something.
 *
 * Zero-width characters and spaces do not count, so a link around only
 * `&#8203;` is empty.
 */
function hasVisibleContent(nodes: readonly HTMLNodeType[]): boolean {
    return nodes.some((node) => {
        if (node.type === "text") {
            return /[^\s\u200B-\u200D\u2060\uFEFF]/.test(node.text);
        }
        if (node.type === "comment") return false;
        if (node.name === "img") {
            return (
                (readAttribute(node, "alt")?.trim() ?? "") !== "" ||
                (readAttribute(node, "src")?.trim() ?? "") !== ""
            );
        }

        return hasVisibleContent(node.children);
    });
}

/**
 * Reads a width or height in pixels from the attribute or from `style`,
 * where `style` wins. Returns `Infinity` when the size is not given or not
 * a plain pixel count, so only an explicit 0 or 1 counts as a pixel.
 */
function readPixelSize(node: HTMLElementNodeType, name: string): number {
    let size: number | undefined;
    for (const match of (readAttribute(node, "style") ?? "").matchAll(
        new RegExp(
            `(?:^|;)\\s*${name}\\s*:\\s*(\\d+)(?:px)?\\s*(?:!\\s*important\\s*)?(?=;|$)`,
            "gi",
        ),
    )) {
        size = Number(match[1]);
    }
    if (size !== undefined) return size;

    const match = readAttribute(node, name)?.match(/^\s*(\d+)(?:px)?\s*$/i);

    return match?.[1] === undefined ? Infinity : Number(match[1]);
}
