import { escapeHTML } from "@sgx4u/string";
import {
    getHTMLAttributeURLScheme,
    parseHTMLFragment,
    type HTMLNodeType,
} from "@sgx4u/string/html-parser";

import { isDOMClobberingName } from "../constants/dom-clobbering-names.constants.js";
import { voidElementSet } from "../constants/sanitizer-policy.constants.js";
import type { ResolvedSanitizerConfigType } from "../create-sanitizer/create-sanitizer.type.js";
import { readSrcsetURLs } from "./read-srcset-urls.util.js";

/** The resolved config as lookup sets, built once per sanitizer. */
export interface SanitizerPolicyType {
    readonly elementAttributes: ReadonlyMap<string, ReadonlySet<string>>;
    readonly unwrapElements: ReadonlySet<string>;
    readonly urlAttributes: ReadonlySet<string>;
    readonly allowedURLSchemes: ReadonlySet<string>;
    readonly comments: boolean;
    readonly dataAttributes: boolean;
}

/** Lowercase `data-` names that are safe to write back as attribute names. */
const dataAttributePattern = /^data-[a-z0-9._-]+$/u;

/** Builds the lookup sets for one resolved config. */
export function createSanitizerPolicy(
    config: ResolvedSanitizerConfigType,
): SanitizerPolicyType {
    const elementAttributes = new Map<string, ReadonlySet<string>>();
    for (const element of config.elements) {
        elementAttributes.set(element.name, new Set(element.attributes));
    }

    return {
        elementAttributes,
        unwrapElements: new Set(config.replaceWithChildrenElements),
        urlAttributes: new Set(config.urlAttributes),
        allowedURLSchemes: new Set(config.allowedURLSchemes),
        comments: config.comments,
        dataAttributes: config.dataAttributes,
    };
}

/**
 * Sanitizes `html` until a pass unwraps nothing, then returns that pass.
 *
 * One pass parses the input and writes the allowed part of the tree.
 * Dropping a subtree or an attribute cannot change how the rest parses,
 * so a pass that unwrapped nothing writes HTML that parses back to the
 * tree it wrote, and sanitizing it again returns it unchanged. Unwrapping
 * is different: it moves children to a new parent, and the parser may
 * then close or split them, as it does for an `li` inside an `li` or a
 * `p` that now holds a `div`. Instead of listing those cases, another
 * pass re-reads the output, so the parser makes the decision.
 *
 * The loop ends because the output of a pass holds no element from
 * `replaceWithChildrenElements`, and a nested `a` is the only other thing
 * a pass unwraps. Each pass that unwraps removes an element, and parsing
 * never adds one, so the element count falls on every repeat.
 */
export function sanitizeWithPolicy(
    html: string,
    policy: SanitizerPolicyType,
): string {
    let output = html;
    const state = { didUnwrap: true };

    while (state.didUnwrap) {
        state.didUnwrap = false;
        output = serializeSanitizedNodes({
            nodes: parseHTMLFragment(output).children,
            policy,
            isInsideLink: false,
            state,
        });
    }

    return output;
}

/**
 * Writes the allowed part of a parsed tree back to HTML.
 *
 * Disallowed elements are dropped with their subtree, and unwrapped
 * elements keep only their children and set `state.didUnwrap`. An `a`
 * inside a kept `a` is unwrapped, because a browser would split the two
 * links and the output would no longer match this tree. Text and
 * attribute values are escaped, every attribute is double-quoted, and
 * every non-void element is closed.
 */
function serializeSanitizedNodes({
    nodes,
    policy,
    isInsideLink,
    state,
}: {
    nodes: readonly HTMLNodeType[];
    policy: SanitizerPolicyType;
    isInsideLink: boolean;
    state: { didUnwrap: boolean };
}): string {
    let output = "";

    for (const node of nodes) {
        if (node.type === "text") {
            output += escapeText(node.text);
            continue;
        }

        if (node.type === "comment") {
            if (policy.comments && isSerializableComment(node.data)) {
                output += `<!--${node.data}-->`;
            }
            continue;
        }

        const allowedAttributes = policy.elementAttributes.get(node.name);
        const isNestedLink = isInsideLink && node.name === "a";

        if (policy.unwrapElements.has(node.name) || isNestedLink) {
            state.didUnwrap = true;
            output += serializeSanitizedNodes({
                nodes: node.children,
                policy,
                isInsideLink,
                state,
            });
            continue;
        }

        if (allowedAttributes === undefined) {
            continue;
        }

        output += `<${node.name}`;
        for (const attribute of node.attributes) {
            if (isAllowedAttribute(attribute, allowedAttributes, policy)) {
                output += ` ${attribute.name}="${escapeText(attribute.value)}"`;
            }
        }
        output += ">";

        if (!voidElementSet.has(node.name)) {
            output += serializeSanitizedNodes({
                nodes: node.children,
                policy,
                isInsideLink: isInsideLink || node.name === "a",
                state,
            });
            output += `</${node.name}>`;
        }
    }

    return output;
}

/** Checks the name, then the clobbering list or the URL scheme, whichever the attribute needs. */
function isAllowedAttribute(
    attribute: { name: string; value: string },
    allowedAttributes: ReadonlySet<string>,
    policy: SanitizerPolicyType,
): boolean {
    const isAllowedName =
        allowedAttributes.has(attribute.name) ||
        (policy.dataAttributes && dataAttributePattern.test(attribute.name));

    if (!isAllowedName) {
        return false;
    }

    // An `id` or `name` that names a built-in would clobber it, so the
    // attribute goes, not the element.
    if (attribute.name === "id" || attribute.name === "name") {
        return !isDOMClobberingName(attribute.value);
    }

    if (!policy.urlAttributes.has(attribute.name)) {
        return true;
    }

    // One rejected candidate drops the whole `srcset`, not only that
    // candidate, so the kept value is always the author's own string.
    const urls =
        attribute.name === "srcset"
            ? readSrcsetURLs(attribute.value)
            : [attribute.value];

    return urls.every((url) => {
        const scheme = getHTMLAttributeURLScheme(url);
        return scheme === undefined || policy.allowedURLSchemes.has(scheme);
    });
}

/**
 * Reports whether comment data re-parses as the same single comment.
 *
 * These are the HTML standard's rules for comment text. Data that breaks
 * them could end the comment early, so it is dropped instead.
 */
function isSerializableComment(data: string): boolean {
    return !(
        data.startsWith(">") ||
        data.startsWith("->") ||
        data.includes("<!--") ||
        data.includes("-->") ||
        data.includes("--!>") ||
        data.endsWith("<!-")
    );
}

/** `escapeHTML` returns a string for every string input. */
function escapeText(value: string): string {
    return escapeHTML(value) as string;
}
