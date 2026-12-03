import { tokenizeHTML } from "../tokenize-html/tokenize-html.js";
import { readInteger } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type {
    HTMLFragmentType,
    HTMLNodeType,
    ParseHTMLFragmentOptionsType,
} from "./parse-html-fragment.type.js";

export type {
    HTMLAttributeType,
    HTMLFragmentType,
    HTMLNodeType,
    ParseHTMLFragmentOptionsType,
} from "./parse-html-fragment.type.js";

type HTMLElementNodeType = Extract<HTMLNodeType, { type: "element" }>;

/** Element name sets the tree builder reads, built on the first parse. */
type ElementSetsType = {
    voidElements: ReadonlySet<string>;
    paragraphClosers: ReadonlySet<string>;
    buttonScope: ReadonlySet<string>;
    listItemBoundaries: ReadonlySet<string>;
    tableBoundaries: ReadonlySet<string>;
    tableSectionBoundaries: ReadonlySet<string>;
    tableRowBoundaries: ReadonlySet<string>;
};

/** The state of one parse: the root, the open elements, and the dropped start tags. */
type TreeBuilderType = {
    fragment: HTMLFragmentType;
    openElements: HTMLElementNodeType[];
    /** How many open elements have each name, so a search for a name that is not open stops at once. */
    openElementCounts: Map<string, number>;
    /** Open counts of start tags dropped for depth, by name, so their end tags are ignored. */
    droppedElementCounts: Map<string, number>;
    maximumDepth: number;
    sets: ElementSetsType;
};

const defaultMaximumDepth = 512;

const headingNames: readonly string[] = ["h1", "h2", "h3", "h4", "h5", "h6"];

let elementSets: ElementSetsType | undefined;

/**
 * Builds a tree from HTML with a tolerant, non-recursive tree builder.
 *
 * Tokens come from {@link tokenizeHTML}. Void elements take no children.
 * A start tag closes an open `p`, `li`, `dt`, `dd`, `option`, `optgroup`,
 * `tr`, `td`, `th`, `thead`, `tbody`, `tfoot`, `rb`, `rt`, `rp`, `rtc`,
 * or heading that the HTML specification would end there. An end tag
 * closes everything up to the nearest open element with its name, and an
 * end tag with no open element is ignored. Doctypes are dropped. The open
 * elements live in an array, so deep nesting cannot overflow the call
 * stack. A non-string returns `undefined`.
 *
 * This is not the full WHATWG tree construction: there is no adoption
 * agency algorithm, no foster parenting, and no implied `html`, `head`,
 * `body`, or `tbody`. SVG and MathML are parsed as ordinary elements.
 *
 * @param value - The HTML source.
 * @example
 * parseHTMLFragment("<p>a<p>b").children.length; // 2
 */
export function parseHTMLFragment(value: string): HTMLFragmentType;
/**
 * @throws {@link TypeError} When `maximumDepth` is present and is not a number.
 * @throws {@link RangeError} When `maximumDepth` is not an integer of at least 1.
 */
export function parseHTMLFragment(
    options: ParseHTMLFragmentOptionsType,
): HTMLFragmentType;
/**
 * @returns The fragment, or `undefined` when the value is not a string.
 * @throws {@link TypeError} When `maximumDepth` is present and is not a number.
 * @throws {@link RangeError} When `maximumDepth` is not an integer of at least 1.
 */
export function parseHTMLFragment(
    valueOrOptions: unknown,
): HTMLFragmentType | undefined;
/** @returns The fragment, or `undefined` when `value` is not a string. */
export function parseHTMLFragment(
    valueOrOptions: unknown,
): HTMLFragmentType | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            maximumDepth: readInteger({
                name: "maximumDepth",
                value: record.maximumDepth,
                minimum: 1,
                maximum: undefined,
                fallback: defaultMaximumDepth,
                functionName: "parseHTMLFragment",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    return buildTree({
        html: resolved.value,
        maximumDepth: resolved.options.maximumDepth,
    });
}

/** Feeds every token of `html` to a new tree builder. */
function buildTree({
    html,
    maximumDepth,
}: {
    html: string;
    maximumDepth: number;
}): HTMLFragmentType {
    const builder: TreeBuilderType = {
        fragment: { type: "fragment", children: [] },
        openElements: [],
        openElementCounts: new Map(),
        droppedElementCounts: new Map(),
        maximumDepth,
        sets: readElementSets(),
    };

    for (const token of tokenizeHTML(html)) {
        if (token.type === "text") {
            appendText({ builder, text: token.text });
        } else if (token.type === "comment") {
            currentChildren(builder).push({
                type: "comment",
                data: token.data,
            });
        } else if (token.type === "start-tag") {
            insertElement({
                builder,
                name: token.name,
                attributes: token.attributes,
            });
        } else if (token.type === "end-tag") {
            closeElement({ builder, name: token.name });
        }
    }

    return builder.fragment;
}

/** The element name sets, built on the first call. */
function readElementSets(): ElementSetsType {
    elementSets ??= {
        voidElements: createNameSet(
            "area base basefont bgsound br col embed frame hr img input keygen link meta param source track wbr",
        ),
        paragraphClosers: createNameSet(
            "address article aside blockquote center dd details dialog dir div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hgroup hr li listing main menu nav ol p plaintext pre search section summary table ul xmp",
        ),
        buttonScope: createNameSet(
            "applet button caption html marquee object table td template th",
        ),
        // The WHATWG special elements, without `address`, `div`, and `p`,
        // which a new list item may close through.
        listItemBoundaries: createNameSet(
            "applet area article aside base basefont bgsound blockquote body br button caption center col colgroup dd details dir dl dt embed fieldset figcaption figure footer form frame frameset h1 h2 h3 h4 h5 h6 head header hgroup hr html iframe img input keygen li link listing main marquee menu meta nav noembed noframes noscript object ol param plaintext pre script search section select source style summary table tbody td template textarea tfoot th thead title tr track ul wbr xmp",
        ),
        tableBoundaries: createNameSet("table template"),
        tableSectionBoundaries: createNameSet(
            "table tbody template tfoot thead",
        ),
        tableRowBoundaries: createNameSet(
            "table tbody template tfoot thead tr",
        ),
    };

    return elementSets;
}

/** Appends text, merging it into a text node that is already last. */
function appendText({
    builder,
    text,
}: {
    builder: TreeBuilderType;
    text: string;
}): void {
    const children = currentChildren(builder);
    const lastChild = children.at(-1);
    if (lastChild?.type === "text") {
        lastChild.text += text;
        return;
    }

    children.push({ type: "text", text });
}

/** The child list that new nodes are appended to. */
function currentChildren(builder: TreeBuilderType): HTMLNodeType[] {
    return builder.openElements.at(-1)?.children ?? builder.fragment.children;
}

/**
 * Handles a start tag: closes the elements it implies, then appends it.
 *
 * A start tag that would go past `maximumDepth` is dropped and counted,
 * so its end tag does not close an ancestor with the same name.
 */
function insertElement({
    builder,
    name,
    attributes,
}: {
    builder: TreeBuilderType;
    name: string;
    attributes: HTMLElementNodeType["attributes"];
}): void {
    closeImpliedElements({ builder, name });

    const isVoid = builder.sets.voidElements.has(name);
    if (builder.openElements.length >= builder.maximumDepth) {
        if (!isVoid) {
            const count = builder.droppedElementCounts.get(name) ?? 0;
            builder.droppedElementCounts.set(name, count + 1);
        }
        return;
    }

    const element: HTMLElementNodeType = {
        type: "element",
        name,
        attributes,
        children: [],
    };
    currentChildren(builder).push(element);
    if (isVoid) return;

    builder.openElements.push(element);
    builder.openElementCounts.set(name, countOpen({ builder, name }) + 1);
}

/**
 * Handles an end tag.
 *
 * An end tag for a start tag dropped for depth is consumed by it. Otherwise
 * the nearest open element with the name is closed with everything inside.
 */
function closeElement({
    builder,
    name,
}: {
    builder: TreeBuilderType;
    name: string;
}): void {
    const droppedCount = builder.droppedElementCounts.get(name) ?? 0;
    if (droppedCount > 0) {
        builder.droppedElementCounts.set(name, droppedCount - 1);
        return;
    }

    if (countOpen({ builder, name }) === 0) return;

    const { openElements } = builder;
    for (let index = openElements.length - 1; index >= 0; index -= 1) {
        if ((openElements[index] as HTMLElementNodeType).name === name) {
            closeTo({ builder, index });
            return;
        }
    }
}

function createNameSet(names: string): ReadonlySet<string> {
    return new Set(names.split(" "));
}

/** Closes the open elements that the specification ends before a `name` start tag. */
function closeImpliedElements({
    builder,
    name,
}: {
    builder: TreeBuilderType;
    name: string;
}): void {
    const { sets } = builder;

    if (name === "li") {
        closeNearest({
            builder,
            targets: ["li"],
            boundaries: sets.listItemBoundaries,
        });
    } else if (name === "dd" || name === "dt") {
        closeNearest({
            builder,
            targets: ["dd", "dt"],
            boundaries: sets.listItemBoundaries,
        });
    } else if (name === "tr") {
        closeNearest({
            builder,
            targets: ["tr"],
            boundaries: sets.tableSectionBoundaries,
        });
    } else if (name === "td" || name === "th") {
        closeNearest({
            builder,
            targets: ["td", "th"],
            boundaries: sets.tableRowBoundaries,
        });
    } else if (name === "thead" || name === "tbody" || name === "tfoot") {
        closeNearest({
            builder,
            targets: ["thead", "tbody", "tfoot"],
            boundaries: sets.tableBoundaries,
        });
    }

    if (sets.paragraphClosers.has(name)) {
        closeNearest({ builder, targets: ["p"], boundaries: sets.buttonScope });
    }

    if (headingNames.includes(name)) {
        closeCurrent({ builder, names: headingNames });
    } else if (name === "option") {
        closeCurrent({ builder, names: ["option"] });
    } else if (name === "optgroup") {
        closeCurrent({ builder, names: ["option"] });
        closeCurrent({ builder, names: ["optgroup"] });
    } else if (
        (name === "rb" || name === "rtc") &&
        hasOpenElement({ builder, name: "ruby" })
    ) {
        closeCurrent({ builder, names: ["rb", "rt", "rp", "rtc"] });
    } else if (
        (name === "rt" || name === "rp") &&
        hasOpenElement({ builder, name: "ruby" })
    ) {
        closeCurrent({ builder, names: ["rb", "rt", "rp"] });
    }
}

/** How many open elements are named `name`. */
function countOpen({
    builder,
    name,
}: {
    builder: TreeBuilderType;
    name: string;
}): number {
    return builder.openElementCounts.get(name) ?? 0;
}

/**
 * Pops the open element at `index` and every element above it.
 *
 * The start tags dropped for depth were all inside the deepest open
 * element, so they are forgotten once it closes.
 */
function closeTo({
    builder,
    index,
}: {
    builder: TreeBuilderType;
    index: number;
}): void {
    const { openElements, openElementCounts } = builder;
    for (
        let openIndex = index;
        openIndex < openElements.length;
        openIndex += 1
    ) {
        const { name } = openElements[openIndex] as HTMLElementNodeType;
        openElementCounts.set(name, countOpen({ builder, name }) - 1);
    }

    openElements.length = index;
    builder.droppedElementCounts.clear();
}

/**
 * Closes the nearest open element named in `targets`, and everything
 * inside it, unless a boundary element is open nearer.
 */
function closeNearest({
    builder,
    targets,
    boundaries,
}: {
    builder: TreeBuilderType;
    targets: readonly string[];
    boundaries: ReadonlySet<string>;
}): void {
    if (!targets.some((name) => countOpen({ builder, name }) > 0)) return;

    const { openElements } = builder;
    for (let index = openElements.length - 1; index >= 0; index -= 1) {
        const openName = (openElements[index] as HTMLElementNodeType).name;
        if (targets.includes(openName)) {
            closeTo({ builder, index });
            return;
        }
        if (boundaries.has(openName)) return;
    }
}

/** Closes the current element while its name is in `names`. */
function closeCurrent({
    builder,
    names,
}: {
    builder: TreeBuilderType;
    names: readonly string[];
}): void {
    const { openElements } = builder;
    while (
        openElements.length > 0 &&
        names.includes((openElements.at(-1) as HTMLElementNodeType).name)
    ) {
        closeTo({ builder, index: openElements.length - 1 });
    }
}

/** Whether an element named `name` is open, stopping at the default scope boundaries. */
function hasOpenElement({
    builder,
    name,
}: {
    builder: TreeBuilderType;
    name: string;
}): boolean {
    if (countOpen({ builder, name }) === 0) return false;

    const { openElements, sets } = builder;
    for (let index = openElements.length - 1; index >= 0; index -= 1) {
        const openName = (openElements[index] as HTMLElementNodeType).name;
        if (openName === name) break;
        if (openName !== "button" && sets.buttonScope.has(openName)) {
            return false;
        }
    }

    return true;
}
