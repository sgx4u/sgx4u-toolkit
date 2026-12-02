import { escapeHTML } from "@sgx4u/string";
import {
    getHTMLAttributeURLScheme,
    type HTMLNodeType,
} from "@sgx4u/string/html-parser";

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

/**
 * Builds the lookup sets for one resolved config.
 *
 * `id` and `name` are left out on purpose until the DOM-clobbering
 * denylist lands, so allowing them fails closed instead of open.
 */
export function createSanitizerPolicy(
    config: ResolvedSanitizerConfigType,
): SanitizerPolicyType {
    const elementAttributes = new Map<string, ReadonlySet<string>>();
    for (const element of config.elements) {
        elementAttributes.set(
            element.name,
            new Set(
                element.attributes.filter(
                    (name) => name !== "id" && name !== "name",
                ),
            ),
        );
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
 * Writes the allowed part of a parsed tree back to HTML.
 *
 * Disallowed elements are dropped with their subtree, and unwrapped
 * elements keep only their children. An `a` inside a kept `a` is
 * unwrapped, because a browser would split the two links and the output
 * would no longer match this tree. Text and attribute values are escaped,
 * every attribute is double-quoted, and every non-void element is closed,
 * so parsing the output gives back the same tree. Unwrapping can still
 * leave nesting the parser would close on its own, such as an `li` in an
 * `li`; making that case idempotent is left to the custom-config work.
 */
export function serializeSanitizedNodes({
    nodes,
    policy,
    isInsideLink,
}: {
    nodes: readonly HTMLNodeType[];
    policy: SanitizerPolicyType;
    isInsideLink: boolean;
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
            output += serializeSanitizedNodes({
                nodes: node.children,
                policy,
                isInsideLink,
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
            });
            output += `</${node.name}>`;
        }
    }

    return output;
}

/** Checks the name, then the URL scheme when the attribute holds a URL. */
function isAllowedAttribute(
    attribute: { name: string; value: string },
    allowedAttributes: ReadonlySet<string>,
    policy: SanitizerPolicyType,
): boolean {
    const isAllowedName =
        allowedAttributes.has(attribute.name) ||
        (policy.dataAttributes && dataAttributePattern.test(attribute.name));

    if (!isAllowedName || !policy.urlAttributes.has(attribute.name)) {
        return isAllowedName;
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
