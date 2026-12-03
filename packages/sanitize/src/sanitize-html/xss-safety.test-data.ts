import {
    parseHTMLFragment,
    type HTMLNodeType,
} from "@sgx4u/string/html-parser";
import { createSanitizer, defaultSanitizerConfig } from "../index.js";
import type { SanitizerElementEntryType, SanitizerType } from "../index.js";
import type { XSSVectorConfigNameType } from "./xss-vectors.test-data.js";

/** Default elements with the given names taken out. */
export function defaultElementsWithout(
    names: readonly string[],
): SanitizerElementEntryType[] {
    return defaultSanitizerConfig.elements.filter(
        (entry) =>
            !names.includes(typeof entry === "string" ? entry : entry.name),
    );
}

/** The sanitizers the vectors name. */
export const xssVectorSanitizers: Record<
    XSSVectorConfigNameType,
    SanitizerType
> = {
    default: createSanitizer(),
    comments: createSanitizer({ ...defaultSanitizerConfig, comments: true }),
    idName: createSanitizer({
        ...defaultSanitizerConfig,
        attributes: [...defaultSanitizerConfig.attributes, "id"],
        elements: [
            ...defaultElementsWithout(["a", "img"]),
            { name: "a", attributes: ["href", "name"] },
            { name: "img", attributes: ["src", "alt", "name"] },
        ],
    }),
    idNameUnprefixed: createSanitizer({
        ...defaultSanitizerConfig,
        attributes: [...defaultSanitizerConfig.attributes, "id"],
        elements: [
            ...defaultElementsWithout(["a", "img"]),
            { name: "a", attributes: ["href", "name"] },
            { name: "img", attributes: ["src", "alt", "name"] },
        ],
        idPrefix: false,
    }),
    srcset: createSanitizer({
        ...defaultSanitizerConfig,
        elements: [
            ...defaultElementsWithout(["img"]),
            { name: "img", attributes: ["src", "srcset"] },
        ],
    }),
    https: createSanitizer({
        ...defaultSanitizerConfig,
        elements: [
            ...defaultElementsWithout(["img"]),
            { name: "img", attributes: ["src", "srcset"] },
        ],
        allowedURLSchemes: ["https"],
    }),
    target: createSanitizer({
        ...defaultSanitizerConfig,
        elements: [
            ...defaultElementsWithout(["a"]),
            { name: "a", attributes: ["href", "target", "rel"] },
        ],
    }),
    targetNoRel: createSanitizer({
        ...defaultSanitizerConfig,
        elements: [
            ...defaultElementsWithout(["a"]),
            { name: "a", attributes: ["href", "target"] },
        ],
    }),
    urlAttrs: createSanitizer({
        ...defaultSanitizerConfig,
        elements: [
            ...defaultElementsWithout(["a", "img", "td"]),
            { name: "a", attributes: ["href", "ping"] },
            {
                name: "img",
                attributes: [
                    "src",
                    "lowsrc",
                    "longdesc",
                    "dynsrc",
                    "srcset",
                    "imagesrcset",
                ],
            },
            { name: "td", attributes: ["background"] },
        ],
    }),
    unwrap: createSanitizer({
        ...defaultSanitizerConfig,
        elements: defaultElementsWithout(["span"]),
        replaceWithChildrenElements: ["span", "section"],
    }),
    tel: createSanitizer({
        ...defaultSanitizerConfig,
        allowedURLSchemes: ["http", "https", "mailto", "tel"],
    }),
    data: createSanitizer({ ...defaultSanitizerConfig, dataAttributes: true }),
};

/** Elements that must never appear, whatever the config says. */
const forbiddenElements = new Set([
    "script",
    "style",
    "iframe",
    "frame",
    "frameset",
    "object",
    "embed",
    "applet",
    "noscript",
    "noembed",
    "noframes",
    "template",
    "svg",
    "math",
    "link",
    "meta",
    "base",
    "form",
    "input",
    "button",
    "select",
    "textarea",
    "option",
    "title",
    "xmp",
    "plaintext",
    "listing",
    "details",
    "video",
    "audio",
    "source",
    "picture",
]);

/** Attributes that must never appear, besides names that start with `on`. */
const forbiddenAttributes = new Set(["style", "srcdoc"]);

/** Attributes that hold a URL, or several in `srcset`. */
const urlAttributes = new Set([
    "action",
    "archive",
    "background",
    "cite",
    "codebase",
    "data",
    "dynsrc",
    "formaction",
    "href",
    "icon",
    "imagesrcset",
    "itemid",
    "itemtype",
    "longdesc",
    "lowsrc",
    "manifest",
    "ping",
    "poster",
    "src",
    "srcset",
    "usemap",
    "xlink:href",
]);

/**
 * Describes the first unsafe thing in sanitized `output`, or returns
 * undefined when it holds none.
 *
 * Checks the raw string, then the tree it parses to: every `<` starts a
 * tag or a comment; no forbidden element; no event handler, `style`, or
 * other forbidden attribute; no `javascript`, `vbscript`, or `data`
 * scheme, nor any scheme outside `allowedSchemes`; and, when `config` is
 * given, only the elements and attributes it keeps.
 */
export function findUnsafeOutput(
    output: string,
    allowedSchemes: readonly string[] = ["http", "https", "mailto"],
    config?: SanitizerType["config"],
): string | undefined {
    // A kept comment may hold `<` in its data, so each comment is checked on
    // its own and the stray-`<` check runs on the text around the comments.
    // The scan is by position, not a replace, so nothing is left to re-form.
    let outsideComments = "";
    let position = 0;
    for (;;) {
        const start = output.indexOf("<!--", position);
        if (start === -1) {
            outsideComments += output.slice(position);
            break;
        }
        outsideComments += output.slice(position, start);
        const end = output.indexOf("-->", start + "<!--".length);
        if (end === -1) {
            return "comment that is never closed";
        }
        const data = output.slice(start + "<!--".length, end);
        if (
            data.startsWith(">") ||
            data.startsWith("->") ||
            data.includes("<!--") ||
            data.includes("--!>") ||
            data.endsWith("<!-")
        ) {
            return `comment that ends or nests early: ${data}`;
        }
        position = end + "-->".length;
    }
    const strayBracket = /<(?![a-z][a-z0-9]*[\s>]|\/[a-z][a-z0-9]*>)/u.exec(
        outsideComments,
    );
    if (strayBracket !== null) {
        return `stray < at ${strayBracket.index}`;
    }

    return findUnsafeNode(
        parseHTMLFragment(output).children,
        new Set(allowedSchemes),
        config,
    );
}

function findUnsafeNode(
    nodes: readonly HTMLNodeType[],
    allowedSchemes: ReadonlySet<string>,
    config: SanitizerType["config"] | undefined,
): string | undefined {
    for (const node of nodes) {
        if (node.type !== "element") {
            continue;
        }
        if (forbiddenElements.has(node.name)) {
            return `element ${node.name}`;
        }
        const policy = config?.elements.find(
            (entry) => entry.name === node.name,
        );
        if (config !== undefined && policy === undefined) {
            return `element ${node.name} is not in the config`;
        }
        for (const { name, value } of node.attributes) {
            if (name.startsWith("on") || forbiddenAttributes.has(name)) {
                return `attribute ${name}`;
            }
            const isData = name.startsWith("data-");
            const isForcedRel =
                name === "rel" &&
                node.attributes.some(
                    (attribute) => attribute.name === "target",
                ) &&
                relHasNoopenerAndNoreferrer(value);
            if (
                policy !== undefined &&
                !policy.attributes.includes(name) &&
                !(isData && config?.dataAttributes === true) &&
                !isForcedRel
            ) {
                return `attribute ${name} is not in the config`;
            }
            if (urlAttributes.has(name)) {
                const urls = readOracleURLAttributeValues(name, value);
                for (const url of urls) {
                    const scheme = readOracleScheme(url);
                    if (scheme !== undefined && !allowedSchemes.has(scheme)) {
                        return `${name} scheme ${scheme}`;
                    }
                }
            }
        }
        const hasTarget = node.attributes.some(
            (attribute) => attribute.name === "target",
        );
        if (hasTarget) {
            const rel = node.attributes.find(
                (attribute) => attribute.name === "rel",
            );
            if (rel === undefined || !relHasNoopenerAndNoreferrer(rel.value)) {
                return "target without rel=noopener noreferrer";
            }
        }
        const unsafeChild = findUnsafeNode(
            node.children,
            allowedSchemes,
            config,
        );
        if (unsafeChild !== undefined) {
            return unsafeChild;
        }
    }
    return undefined;
}

/**
 * Reads a URL scheme the way a browser does.
 *
 * This is written separately from `getHTMLAttributeURLScheme`, so the
 * oracle does not check the sanitizer with its own code.
 */
export function readOracleScheme(url: string): string | undefined {
    let start = 0;
    while (start < url.length && url.charCodeAt(start) <= 0x20) {
        start += 1;
    }
    const match = /^([a-z][a-z0-9+.-]*):/iu.exec(
        url.slice(start).replaceAll(/[\t\n\r]/gu, ""),
    );
    return match?.[1]?.toLowerCase();
}

/** Whether `rel` includes both tokens the sanitizer forces when `target` is kept. */
function relHasNoopenerAndNoreferrer(value: string): boolean {
    const tokens = new Set(
        value
            .split(/[\t\n\f\r ]+/u)
            .filter((token) => token !== "")
            .map((token) => token.toLowerCase()),
    );
    return tokens.has("noopener") && tokens.has("noreferrer");
}

/**
 * Returns every URL-like piece of a URL attribute, independently of the
 * sanitizer's own splitter: `srcset` and `imagesrcset` on whitespace and
 * commas, `ping`, `archive`, and `itemtype` on whitespace, everything
 * else as one value.
 */
function readOracleURLAttributeValues(name: string, value: string): string[] {
    if (name === "srcset" || name === "imagesrcset") {
        return readOracleSrcsetTokens(value);
    }
    if (name === "archive" || name === "itemtype" || name === "ping") {
        return value.split(/[\t\n\f\r ]+/u).filter((token) => token !== "");
    }
    return [value];
}

/**
 * Returns every non-empty piece of a `srcset` value after splitting on
 * ASCII whitespace and commas.
 *
 * This matches the sanitizer's fail-closed split, and stays independent
 * of it: a comma with no space after it, such as `1x,javascript:x`, is
 * two pieces, and a vertical tab stays attached so `readOracleScheme`
 * can strip it as a leading control and still see the scheme.
 */
function readOracleSrcsetTokens(value: string): string[] {
    return value.split(/[\t\n\f\r ,]+/u).filter((token) => token !== "");
}
