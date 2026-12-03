import type { HTMLNodeType } from "@sgx4u/string/html-parser";

import { isInlineElementName } from "./element-names.js";
import { escapeLineStart, escapeMarkdownText } from "./escape-markdown-text.js";

export type HTMLElementNodeType = Extract<HTMLNodeType, { type: "element" }>;

/** Settings that every renderer reads. */
export interface RenderOptionsType {
    /** Lowercase names of elements removed with their content. */
    droppedElementNames: ReadonlySet<string>;
    /** Absolute URL for relative `href` and `src`, or `undefined` to keep them. */
    baseURL: string | undefined;
}

/**
 * Which delimiters are already open around the current node.
 *
 * Nested `<b><b>x</b></b>` would otherwise emit `****x****`, and a link
 * inside a link is not valid Markdown.
 */
export interface InlineStateType {
    isInsideLink: boolean;
    isInsideStrong: boolean;
    isInsideEmphasis: boolean;
    isInsideStrikethrough: boolean;
}

export const initialInlineState: InlineStateType = {
    isInsideLink: false,
    isInsideStrong: false,
    isInsideEmphasis: false,
    isInsideStrikethrough: false,
};

/** Renders a run of inline nodes as one finished paragraph, or `""`. */
export function renderParagraph(
    nodes: readonly HTMLNodeType[],
    options: RenderOptionsType,
): string {
    return finalizeInlineText(
        renderInlineContent(nodes, options, initialInlineState),
    );
}

/**
 * Renders inline nodes to raw Markdown.
 *
 * Spaces are not collapsed yet and each `br` is a bare `\n`.
 * {@link finalizeInlineText} turns the result into finished lines.
 */
export function renderInlineContent(
    nodes: readonly HTMLNodeType[],
    options: RenderOptionsType,
    state: InlineStateType,
): string {
    let markdown = "";
    let endsWithBang = false;
    for (const node of mergeAdjacentMarks(nodes, options)) {
        const piece = renderInlineNode(node, options, state);
        if (piece === "") continue;

        // A `!` right before a link would turn it into an image. Text never
        // escapes `!` itself, so a trailing one here is always bare. The
        // last character is tracked instead of read back from `markdown`,
        // which would flatten the concatenated string on every node.
        if (endsWithBang && piece.startsWith("[")) {
            markdown = `${markdown.slice(0, -1)}\\!`;
        }
        markdown += piece;
        endsWithBang = piece.endsWith("!");
    }

    return markdown;
}

/**
 * Joins neighbouring elements of the same mark into one.
 *
 * `<b>a</b><b>b</b>` is one bold run in a browser. Written as `**a****b**`
 * it is not: CommonMark reads the middle `****` as text. Comments and
 * removed elements between the two render nothing, so they do not separate
 * them, and text does. A code mark joins the same way, because `` `a``b` ``
 * would read as one span with a literal backtick pair.
 */
function mergeAdjacentMarks(
    nodes: readonly HTMLNodeType[],
    options: RenderOptionsType,
): readonly HTMLNodeType[] {
    const merged: HTMLNodeType[] = [];
    // The children of the run being built, copied on the first join so the
    // input tree is never changed. Pushing keeps a long run linear.
    let run: HTMLNodeType[] | undefined;
    let runMark: string | undefined;
    for (const node of nodes) {
        if (
            node.type === "comment" ||
            (node.type === "element" &&
                options.droppedElementNames.has(node.name))
        ) {
            continue;
        }

        const mark =
            node.type === "element" ? markKinds.get(node.name) : undefined;
        const previous = merged.at(-1);
        if (
            mark === undefined ||
            mark !== runMark ||
            previous?.type !== "element"
        ) {
            merged.push(node);
            runMark = mark;
            run = undefined;
            continue;
        }

        const children = (node as HTMLElementNodeType).children;
        run ??= [...previous.children];
        for (const child of children) run.push(child);
        merged[merged.length - 1] = { ...previous, children: run };
    }

    return merged;
}

/** Elements that render the same Markdown mark, by the mark they share. */
const markKinds: ReadonlyMap<string, string> = new Map([
    ["strong", "strong"],
    ["b", "strong"],
    ["em", "emphasis"],
    ["i", "emphasis"],
    ["del", "strikethrough"],
    ["s", "strikethrough"],
    ["strike", "strikethrough"],
    ["code", "code"],
    ["kbd", "code"],
    ["samp", "code"],
    ["tt", "code"],
    ["pre", "code"],
]);

function renderInlineNode(
    node: HTMLNodeType,
    options: RenderOptionsType,
    state: InlineStateType,
): string {
    if (node.type === "text") {
        return escapeMarkdownText(collapseWhitespace(node.text));
    }

    // Comments and dropped elements are skipped in mergeAdjacentMarks.
    const element = node as HTMLElementNodeType;
    switch (element.name) {
        case "br":
            return "\n";
        case "strong":
        case "b":
            return renderDelimited(
                element,
                options,
                state,
                "isInsideStrong",
                "**",
            );
        case "em":
        case "i":
            return renderDelimited(
                element,
                options,
                state,
                "isInsideEmphasis",
                "*",
            );
        case "del":
        case "s":
        case "strike":
            return renderDelimited(
                element,
                options,
                state,
                "isInsideStrikethrough",
                "~~",
            );
        case "code":
        case "kbd":
        case "samp":
        case "tt":
        case "pre":
            return formatCodeSpan(collectText(element, options));
        case "a":
            return renderLink(element, options, state);
        case "img":
            return renderImage(element, options);
        case "td":
        case "th":
            // Keeps the words of neighbouring cells apart.
            return `${renderInlineContent(element.children, options, state)} `;
        default: {
            const content = renderInlineContent(
                element.children,
                options,
                state,
            );
            // A block inside inline content, such as a `div` in a link,
            // still separates words.
            return isInlineElementName(element.name) ? content : ` ${content} `;
        }
    }
}

function renderDelimited(
    node: HTMLElementNodeType,
    options: RenderOptionsType,
    state: InlineStateType,
    stateKey: Exclude<keyof InlineStateType, "isInsideLink">,
    delimiter: string,
): string {
    const content = renderInlineContent(node.children, options, {
        ...state,
        [stateKey]: true,
    });
    // A delimiter that touches a letter outside and punctuation inside
    // cannot open or close, as in `Price**:** 5`, and emphasis on a run
    // without a letter or digit carries nothing.
    if (state[stateKey] || !hasLetterOrNumber(content)) {
        return content;
    }

    return wrapCore(content, (core) => `${delimiter}${core}${delimiter}`);
}

/**
 * Wraps the text between leading and trailing whitespace.
 *
 * A delimiter next to whitespace cannot open or close emphasis, so
 * `<b> x </b>` must become ` **x** `, not `** x **`. That holds for every
 * Unicode space, so `<b>Note:&nbsp;</b>` keeps the no-break space outside.
 * Content that is only whitespace is returned without markup. Emphasis and
 * links cannot span a paragraph break either, so each paragraph of the
 * content is wrapped by itself.
 */
function wrapCore(content: string, wrap: (core: string) => string): string {
    return content
        .split(/(\n(?: *\n)+)/)
        .map((part, index) => (index % 2 === 1 ? part : wrapLine(part, wrap)))
        .join("");
}

function wrapLine(content: string, wrap: (core: string) => string): string {
    let start = 0;
    let end = content.length;
    while (start < end && isEdgeWhitespace(content[start])) start += 1;
    while (end > start && isEdgeWhitespace(content[end - 1])) end -= 1;

    if (start === end) {
        return content;
    }

    return (
        content.slice(0, start) +
        wrap(content.slice(start, end)) +
        content.slice(end)
    );
}

function isInlineWhitespace(character: string | undefined): boolean {
    return character === " " || character === "\n";
}

/** Whether `character` is a space as CommonMark counts it next to a delimiter. */
function isEdgeWhitespace(character: string | undefined): boolean {
    return character !== undefined && /\s/u.test(character);
}

function hasLetterOrNumber(text: string): boolean {
    return /[\p{L}\p{N}]/u.test(text);
}

function renderLink(
    node: HTMLElementNodeType,
    options: RenderOptionsType,
    state: InlineStateType,
): string {
    const content = renderInlineContent(node.children, options, {
        ...state,
        isInsideLink: true,
    });
    const href = readAttribute(node, "href");
    if (state.isInsideLink || href === undefined) {
        return content;
    }

    const destination = formatDestination(resolveURL(href, options.baseURL));
    const title = formatTitle(readAttribute(node, "title"));
    const linkSuffix = `(${destination}${title})`;
    if (content.trim() === "") {
        return `[]${linkSuffix}${content}`;
    }

    return wrapCore(content, (core) => `[${core}]${linkSuffix}`);
}

function renderImage(
    node: HTMLElementNodeType,
    options: RenderOptionsType,
): string {
    const alternativeText = escapeMarkdownText(
        collapseWhitespace(readAttribute(node, "alt") ?? "").trim(),
    );
    const source = resolveURL(
        readAttribute(node, "src") ?? "",
        options.baseURL,
    );
    if (source === "") {
        return alternativeText;
    }

    const title = formatTitle(readAttribute(node, "title"));
    return `![${alternativeText}](${formatDestination(source)}${title})`;
}

export function readAttribute(
    node: HTMLElementNodeType,
    name: string,
): string | undefined {
    return node.attributes.find((attribute) => attribute.name === name)?.value;
}

/**
 * Strips what the URL parser strips, then resolves against `baseURL`.
 *
 * A value the URL parser rejects is kept as written.
 */
function resolveURL(value: string, baseURL: string | undefined): string {
    const stripped = trimControlsAndSpaces(value.replace(/[\t\n\r]/g, ""));
    if (baseURL === undefined || stripped === "") {
        return stripped;
    }

    try {
        return new URL(stripped, baseURL).href;
    } catch {
        return stripped;
    }
}

/** Trims C0 controls and spaces from both ends, as the URL parser does. */
function trimControlsAndSpaces(text: string): string {
    let start = 0;
    let end = text.length;
    while (start < end && text.charCodeAt(start) <= 0x20) start += 1;
    while (end > start && text.charCodeAt(end - 1) <= 0x20) end -= 1;

    return text.slice(start, end);
}

/**
 * Makes a URL safe as a link destination.
 *
 * Spaces and angle brackets are percent-encoded, which the URL means the
 * same way. A backslash is always escaped, because CommonMark would read
 * one before punctuation as an escape and change the URL. Parentheses are
 * escaped only when unbalanced, so `Markdown_(language)` stays readable.
 */
function formatDestination(url: string): string {
    const encoded = url.replace(
        /[ <>]/g,
        (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
    );

    return encoded.replace(
        hasBalancedParentheses(encoded) ? /\\/g : /[()\\]/g,
        "\\$&",
    );
}

function hasBalancedParentheses(text: string): boolean {
    let depth = 0;
    for (const character of text) {
        if (character === "(") depth += 1;
        if (character === ")") depth -= 1;
        if (depth < 0) return false;
    }

    return depth === 0;
}

function formatTitle(title: string | undefined): string {
    const text = collapseWhitespace(title ?? "").trim();
    if (text === "") {
        return "";
    }

    return ` "${text.replace(/["\\]/g, "\\$&")}"`;
}

/**
 * Formats text as a code span with a fence longer than any backtick run.
 *
 * Whitespace is collapsed as a browser shows it. A space pads a span that
 * starts or ends with a backtick, which CommonMark strips again.
 */
function formatCodeSpan(text: string): string {
    const content = collapseWhitespace(text).trim();
    if (content === "") {
        return "";
    }

    const fence = "`".repeat(longestRunLength(content, "`") + 1);
    const padding = content.startsWith("`") || content.endsWith("`") ? " " : "";
    return `${fence}${padding}${content}${padding}${fence}`;
}

/** Length of the longest run of `character` in `text`. */
export function longestRunLength(text: string, character: string): number {
    let longest = 0;
    let current = 0;
    for (const textCharacter of text) {
        current = textCharacter === character ? current + 1 : 0;
        if (current > longest) longest = current;
    }

    return longest;
}

/**
 * Joins the raw text of an element's descendants, with `\n` for `br`.
 *
 * Dropped elements and comments add nothing.
 */
export function collectText(
    node: HTMLElementNodeType,
    options: RenderOptionsType,
): string {
    let text = "";
    for (const child of node.children) {
        if (child.type === "text") {
            text += child.text;
        } else if (
            child.type === "element" &&
            !options.droppedElementNames.has(child.name)
        ) {
            text += child.name === "br" ? "\n" : collectText(child, options);
        }
    }

    return text;
}

/** Collapses HTML whitespace runs to one space, as a browser renders text. */
function collapseWhitespace(text: string): string {
    return text.replace(/[\t\n\f\r ]+/g, " ");
}

/**
 * Turns raw inline Markdown into finished lines.
 *
 * Space runs become one space, and spaces around line breaks and at the
 * ends are removed. One `br` becomes a CommonMark hard line break (a
 * backslash before the newline). Two or more in a row become a paragraph
 * break. The start of every line is escaped.
 */
export function finalizeInlineText(raw: string): string {
    const text = trimSpacesAndNewlines(
        raw.replace(/ {2,}/g, " ").replace(/ ?\n ?/g, "\n"),
    );
    if (!hasVisibleCharacter(text)) {
        return "";
    }

    return text
        .split(/\n{2,}/)
        .map((paragraph) =>
            paragraph.split("\n").map(escapeLineStart).join("\\\n"),
        )
        .join("\n\n");
}

/**
 * Whether `text` holds a character that shows something. Spaces, no-break
 * spaces, and zero-width characters do not, so `<p>&nbsp;</p>` is empty.
 */
export function hasVisibleCharacter(text: string): boolean {
    return /[^\s\u200B-\u200D\u2060\uFEFF]/u.test(text);
}

/** Trims with index loops, because an anchored regex can backtrack on long runs. */
function trimSpacesAndNewlines(text: string): string {
    let start = 0;
    let end = text.length;
    while (start < end && isInlineWhitespace(text[start])) start += 1;
    while (end > start && isInlineWhitespace(text[end - 1])) end -= 1;

    return text.slice(start, end);
}
