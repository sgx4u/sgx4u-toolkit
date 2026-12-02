/**
 * Elements removed with everything inside them.
 *
 * They hold code, styling, embedded documents, or document metadata, none
 * of which is readable text.
 */
export const alwaysDroppedElementNames: readonly string[] = [
    "script",
    "style",
    "noscript",
    "template",
    "head",
    "svg",
    "math",
    "iframe",
    "object",
    "embed",
    "canvas",
];

/**
 * Elements whose content flows inside a paragraph.
 *
 * Any other element is a block: it ends the current paragraph. Unknown
 * and custom elements are blocks, because most of them wrap layout.
 * Table cells are inline so a cell outside a table stays in its paragraph.
 * Inside a table, `renderTable` reads the cells itself.
 */
const inlineElementNames: ReadonlySet<string> = new Set([
    "a",
    "abbr",
    "acronym",
    "b",
    "bdi",
    "bdo",
    "big",
    "br",
    "button",
    "cite",
    "code",
    "data",
    "del",
    "dfn",
    "em",
    "font",
    "i",
    "img",
    "ins",
    "kbd",
    "label",
    "mark",
    "nobr",
    "output",
    "q",
    "s",
    "samp",
    "small",
    "span",
    "strike",
    "strong",
    "sub",
    "sup",
    "td",
    "th",
    "time",
    "tt",
    "u",
    "var",
    "wbr",
]);

export function isInlineElementName(name: string): boolean {
    return inlineElementNames.has(name);
}
