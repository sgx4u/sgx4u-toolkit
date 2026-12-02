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
    readonly idPrefix: string | false;
    /** True when `id` or `name` is allowed, so references should be rewritten. */
    readonly prefixIdReferences: boolean;
}

/** Lowercase `data-` names that are safe to write back as attribute names. */
const dataAttributePattern = /^data-[a-z0-9._-]+$/u;

/** ASCII whitespace, used to split a space-separated URL list. */
const asciiWhitespace = /[\t\n\f\r ]+/u;

/** ASCII whitespace and commas, used to split a `srcset` value. */
const srcsetSeparator = /[\t\n\f\r ,]+/u;

/** URL attributes whose value is a list of space-separated URLs. */
const spaceSeparatedURLAttributes = new Set(["archive", "itemtype", "ping"]);

/** URL attributes written in the HTML `srcset` syntax. */
const srcsetURLAttributes = new Set(["imagesrcset", "srcset"]);

/**
 * Attributes whose values are one or more element ids, as a space-separated
 * list. `for` is handled on its own because it is a single id.
 */
const idReferenceListAttributes = new Set([
    "aria-activedescendant",
    "aria-controls",
    "aria-describedby",
    "aria-details",
    "aria-errormessage",
    "aria-flowto",
    "aria-labelledby",
    "aria-owns",
    "headers",
]);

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
        idPrefix: config.idPrefix,
        prefixIdReferences:
            typeof config.idPrefix === "string" &&
            config.needsDomClobberingDenylist,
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
                output += `<!--${replaceInvalidScalarValues(node.data)}-->`;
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
        for (const attribute of attributesToWrite(
            node.attributes,
            allowedAttributes,
            policy,
        )) {
            output += ` ${attribute.name}="${escapeText(attribute.value)}"`;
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

const requiredRelTokens = ["noopener", "noreferrer"] as const;

/**
 * Returns the attributes that will be written on one element.
 *
 * When `target` is kept, `rel` always includes `noopener` and
 * `noreferrer`, even if `rel` is not on the allowlist. Named targets
 * do not imply `noopener` in the browser, so a kept `target` without
 * those tokens would leave `window.opener` set. Existing `rel` tokens
 * are kept when `rel` itself is allowed, and the two required tokens
 * are appended if they are missing. A `rel` that is not allowed is
 * replaced by only those two tokens.
 */
function attributesToWrite(
    attributes: readonly { name: string; value: string }[],
    allowedAttributes: ReadonlySet<string>,
    policy: SanitizerPolicyType,
): readonly { name: string; value: string }[] {
    const kept: { name: string; value: string }[] = [];
    for (const attribute of attributes) {
        const written = writtenAttribute(attribute, allowedAttributes, policy);
        if (written !== undefined) {
            kept.push(written);
        }
    }
    return withForcedRel(kept);
}

/** Adds or merges `noopener noreferrer` when `target` is present. */
function withForcedRel(
    attributes: readonly { name: string; value: string }[],
): readonly { name: string; value: string }[] {
    if (!attributes.some((attribute) => attribute.name === "target")) {
        return attributes;
    }

    const rel = attributes.find((attribute) => attribute.name === "rel");
    const tokens =
        rel === undefined
            ? []
            : rel.value.split(asciiWhitespace).filter((token) => token !== "");
    const seen = new Set(tokens.map(toASCIILowerCase));
    const merged = [...tokens];
    for (const required of requiredRelTokens) {
        if (!seen.has(required)) {
            merged.push(required);
        }
    }
    const value = merged.join(" ");
    if (rel === undefined) {
        return [...attributes, { name: "rel", value }];
    }
    return attributes.map((attribute) =>
        attribute.name === "rel" ? { name: "rel", value } : attribute,
    );
}

/** Lowercases A–Z only, leaving every other code unit unchanged. */
function toASCIILowerCase(value: string): string {
    let result = "";
    for (const character of value) {
        result +=
            character >= "A" && character <= "Z"
                ? String.fromCharCode(character.charCodeAt(0) + 32)
                : character;
    }
    return result;
}

/**
 * Returns the attribute to write, or `undefined` to drop it.
 *
 * `id` and `name` are prefixed when `idPrefix` is a string, then checked
 * against the clobbering denylist on the final value, so `id="cookie"`
 * becomes `user-content-cookie` and is kept, while a custom prefix that
 * produces a built-in name is still dropped. Same-document `#fragment`
 * hrefs, `usemap` hashes, `for`, `headers`, and ARIA IDREF lists are
 * prefixed only when `id` or `name` is allowed, so a link to a host-page
 * id is left alone when the sanitizer is not also prefixing ids.
 */
function writtenAttribute(
    attribute: { name: string; value: string },
    allowedAttributes: ReadonlySet<string>,
    policy: SanitizerPolicyType,
): { name: string; value: string } | undefined {
    if (!isAllowedAttribute(attribute, allowedAttributes, policy)) {
        return undefined;
    }

    if (attribute.name === "id" || attribute.name === "name") {
        const value = prefixedNamedValue(attribute.value, policy.idPrefix);
        if (isDOMClobberingName(value)) {
            return undefined;
        }
        return { name: attribute.name, value };
    }

    if (policy.prefixIdReferences && typeof policy.idPrefix === "string") {
        if (attribute.name === "href" || attribute.name === "usemap") {
            return {
                name: attribute.name,
                value: prefixedFragment(attribute.value, policy.idPrefix),
            };
        }
        if (attribute.name === "for") {
            return {
                name: attribute.name,
                value: prefixedNamedValue(attribute.value, policy.idPrefix),
            };
        }
        if (idReferenceListAttributes.has(attribute.name)) {
            return {
                name: attribute.name,
                value: prefixedNamedTokenList(attribute.value, policy.idPrefix),
            };
        }
    }

    return attribute;
}

/** Prefixes `value` unless it is empty or already starts with `prefix`. */
function prefixedNamedValue(value: string, prefix: string | false): string {
    if (prefix === false || value === "" || value.startsWith(prefix)) {
        return value;
    }
    return prefix + value;
}

/**
 * Prefixes a same-document fragment (`#id`). Other URLs, `#` alone,
 * hash routes (`#/path`), and text fragments (`#:~:text=`) are left
 * unchanged.
 */
function prefixedFragment(value: string, prefix: string): string {
    if (value.length < 2 || !value.startsWith("#")) {
        return value;
    }
    const fragment = value.slice(1);
    if (fragment.startsWith("/") || fragment.startsWith(":~:")) {
        return value;
    }
    return `#${prefixedNamedValue(fragment, prefix)}`;
}

/** Prefixes each whitespace-separated id in an IDREF list. */
function prefixedNamedTokenList(value: string, prefix: string): string {
    return value
        .split(asciiWhitespace)
        .filter((token) => token !== "")
        .map((token) => prefixedNamedValue(token, prefix))
        .join(" ");
}

/** Checks the name, then the URL scheme, whichever the attribute needs. */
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

    if (!policy.urlAttributes.has(attribute.name)) {
        return true;
    }

    // One rejected piece drops the whole attribute, so a kept value is
    // always the author's own string.
    return readURLAttributeValues(attribute.name, attribute.value).every(
        (url) => {
            const scheme = getHTMLAttributeURLScheme(url);
            return scheme === undefined || policy.allowedURLSchemes.has(scheme);
        },
    );
}

/**
 * Returns every URL-like piece of a URL attribute value.
 *
 * `srcset` and `imagesrcset` are split on ASCII whitespace and commas, as
 * the srcset check does: a comma can start a new candidate with no space
 * after it. `ping`, `archive`, and `itemtype` are space-separated URL lists, so
 * `https://ok javascript:x` is two URLs. Every other URL attribute is one
 * value.
 */
function readURLAttributeValues(name: string, value: string): string[] {
    if (srcsetURLAttributes.has(name)) {
        return value.split(srcsetSeparator).filter((token) => token !== "");
    }
    if (spaceSeparatedURLAttributes.has(name)) {
        return value.split(asciiWhitespace).filter((token) => token !== "");
    }
    return [value];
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

/**
 * Maps U+0000 and lone surrogates to U+FFFD, then escapes markup.
 *
 * The HTML parser already does this in attributes and comments, but
 * keeps a raw NUL in the data state (ordinary text). Writing every text
 * and attribute value through this helper means the output never
 * contains a NUL that would fail a PostgreSQL `text` insert, or a lone
 * surrogate that a strict UTF-8 encoder would reject.
 */
function escapeText(value: string): string {
    return escapeHTML(replaceInvalidScalarValues(value)) as string;
}

/**
 * Maps U+0000 and lone surrogates to U+FFFD.
 *
 * `toWellFormed` is the same replacement `String.prototype.toWellFormed`
 * makes. Comment data uses this without HTML escaping, because a comment
 * must keep its raw text.
 */
function replaceInvalidScalarValues(value: string): string {
    return value.replaceAll("\0", "\uFFFD").toWellFormed();
}
