import { escapeHTML } from "@sgx4u/string";
import {
    getHTMLAttributeURLScheme,
    parseHTMLFragment,
    type HTMLNodeType,
} from "@sgx4u/string/html-parser";

import { isDOMClobberingName } from "../constants/dom-clobbering-names.constants.js";
import { voidElementSet } from "../constants/sanitizer-policy.constants.js";
import type { ResolvedSanitizerConfigType } from "../create-sanitizer/create-sanitizer.type.js";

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

/** ASCII whitespace and commas, used to split a `srcset` value. */
const srcsetSeparator = /[\t\n\f\r ,]+/u;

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
 * The number of parse-and-write passes `sanitizeWithPolicy` will run.
 *
 * The first pass unwraps. Only unwrapping can leave nesting the parser
 * would close on its own, so one more pass is enough for the parser to
 * settle that nesting. The last pass does not unwrap: any remaining
 * unwrapped element, or nested `a`, is dropped with its subtree. That
 * fail-closed rule keeps the work linear in the input length, even if a
 * later change made a pass remove only one element.
 */
export const maximumSanitizePasses = 2;

/**
 * Sanitizes `html` in at most {@link maximumSanitizePasses} passes.
 *
 * A pass that unwraps nothing is already stable, because dropping a
 * subtree or an attribute cannot change how the rest parses, and the
 * input of that pass was itself the output of `parseHTMLFragment`. A
 * pass that unwraps is followed by one more pass so the parser can close
 * or split what unwrapping moved, for example an `li` inside an `li`.
 * Teaching the serializer each of those pairs would copy the parser's
 * close rules, and would miss any pair we forgot. The extra pass lets
 * the parser decide.
 */
export function sanitizeWithPolicy(
    html: string,
    policy: SanitizerPolicyType,
    maximumPasses: number = maximumSanitizePasses,
): string {
    return runSanitizePasses(html, policy, maximumPasses).output;
}

/** Returns the output and the number of parse-and-write passes used. */
export function countSanitizePasses(
    html: string,
    policy: SanitizerPolicyType,
    maximumPasses: number = maximumSanitizePasses,
): { output: string; passes: number } {
    return runSanitizePasses(html, policy, maximumPasses);
}

function runSanitizePasses(
    html: string,
    policy: SanitizerPolicyType,
    maximumPasses: number,
): { output: string; passes: number } {
    let output = html;
    let passes = 0;

    while (passes < maximumPasses) {
        const state = {
            didUnwrap: false,
            dropRemaining: passes === maximumPasses - 1,
        };
        output = serializeSanitizedNodes({
            nodes: parseHTMLFragment(output).children,
            policy,
            isInsideLink: false,
            state,
        });
        passes += 1;
        if (!state.didUnwrap) {
            break;
        }
    }

    return { output, passes };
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
    state: { didUnwrap: boolean; dropRemaining: boolean };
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
            // The last pass drops leftovers with their subtree, so a
            // crafted input cannot force another walk of the whole tree
            // for each remaining element.
            if (!state.dropRemaining) {
                output += serializeSanitizedNodes({
                    nodes: node.children,
                    policy,
                    isInsideLink,
                    state,
                });
            }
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

    // Every piece split on ASCII whitespace or a comma is checked as a URL,
    // not only the candidates the HTML standard would read. A comma can end
    // a candidate with no space after it, so `1x,javascript:x` is two pieces
    // and Chromium will load the second. A comma inside a URL is also a
    // split, so a value such as `a.png,data:x` is dropped. That is the
    // fail-closed trade-off. One rejected piece drops the whole `srcset`,
    // so the kept value is always the author's own string.
    const urls =
        attribute.name === "srcset"
            ? attribute.value
                  .split(srcsetSeparator)
                  .filter((token) => token !== "")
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
