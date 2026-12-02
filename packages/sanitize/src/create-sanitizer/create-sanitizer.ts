import { formatExpectedError } from "@sgx4u/internal";

import {
    alwaysRejectedSchemeSet,
    alwaysRemovedElementSet,
    urlAttributes,
} from "../constants/sanitizer-policy.constants.js";
import { defaultSanitizerConfig } from "../default-sanitizer-config.js";
import {
    createSanitizerPolicy,
    sanitizeWithPolicy,
} from "../utils/serialize-sanitized-nodes.util.js";
import type {
    ResolvedElementPolicyType,
    ResolvedSanitizerConfigType,
    SanitizerAttributeEntryType,
    SanitizerConfigType,
    SanitizerElementEntryType,
    SanitizerType,
} from "./create-sanitizer.type.js";

const allowedConfigKeys = new Set([
    "elements",
    "removeElements",
    "replaceWithChildrenElements",
    "attributes",
    "removeAttributes",
    "comments",
    "dataAttributes",
    "allowedURLSchemes",
    "idPrefix",
]);

const allowedElementEntryKeys = new Set([
    "name",
    "attributes",
    "removeAttributes",
]);

const allowedAttributeEntryKeys = new Set(["name"]);

/**
 * Returns a sanitizer that holds a validated, frozen policy.
 *
 * An omitted `config`, or one with no fields, uses {@link defaultSanitizerConfig}.
 * An empty array on a field is a narrowing: `elements: []` allows no
 * elements. The returned object has the frozen `config` and a
 * `sanitizeHTML` method that applies it.
 *
 * @param config - A partial policy. Unknown keys and unsafe values throw.
 * @returns A sanitizer with a frozen `config` and a `sanitizeHTML` method.
 * @throws {@link TypeError} When `config` is not a plain object, a field has the wrong type, or a key is unknown.
 * @throws {@link RangeError} When a name is malformed, `idPrefix` is invalid, a forbidden element, attribute, or scheme is requested, or two fields conflict.
 * @example
 * createSanitizer().sanitizeHTML('<a href="javascript:x()" onclick="y()">Hi</a>')
 * // "<a>Hi</a>"
 */
export function createSanitizer(config?: SanitizerConfigType): SanitizerType {
    if (config !== undefined && !isPlainObject(config)) {
        throwTypeError("config", "an object", config);
    }

    const record = (config ?? {}) as Record<string, unknown>;
    assertKnownKeys(record, allowedConfigKeys, "config");

    const comments = readBooleanField(record, "comments", "config.comments");
    const dataAttributes = readBooleanField(
        record,
        "dataAttributes",
        "config.dataAttributes",
    );
    const elementEntries = readElementEntries({
        value: readOwnProperty(record, "elements"),
        path: "config.elements",
        fallback: defaultSanitizerConfig.elements,
        allowAttributeLists: true,
    });
    const removedNames = new Set(
        readElementEntries({
            value: readOwnProperty(record, "removeElements"),
            path: "config.removeElements",
            fallback: defaultSanitizerConfig.removeElements,
            allowAttributeLists: false,
        }).map((entry) => entry.name),
    );
    const unwrapNames = readElementEntries({
        value: readOwnProperty(record, "replaceWithChildrenElements"),
        path: "config.replaceWithChildrenElements",
        fallback: defaultSanitizerConfig.replaceWithChildrenElements,
        allowAttributeLists: false,
    }).map((entry) => entry.name);
    const globalAttributes = new Set(
        readAttributeEntries(
            readOwnProperty(record, "attributes"),
            "config.attributes",
            defaultSanitizerConfig.attributes,
        ),
    );
    const removedAttributes = new Set(
        readAttributeEntries(
            readOwnProperty(record, "removeAttributes"),
            "config.removeAttributes",
            defaultSanitizerConfig.removeAttributes,
        ),
    );
    const allowedURLSchemes = readSchemes(
        readOwnProperty(record, "allowedURLSchemes"),
        "config.allowedURLSchemes",
    );
    const idPrefix = readIdPrefix(
        readOwnProperty(record, "idPrefix"),
        "config.idPrefix",
    );

    for (const name of unwrapNames) {
        if (alwaysRemovedElementSet.has(name)) {
            throwRangeError(
                "config.replaceWithChildrenElements",
                "an element that can be unwrapped",
                name,
            );
        }
    }

    const unwrapNameSet = new Set(unwrapNames);
    const elements = buildElementPolicies({
        elementEntries,
        removedNames,
        unwrapNameSet,
        globalAttributes,
        removedAttributes,
    });

    const resolvedConfig: ResolvedSanitizerConfigType = Object.freeze({
        elements: Object.freeze(elements),
        replaceWithChildrenElements: Object.freeze([...unwrapNameSet].sort()),
        comments: comments ?? defaultSanitizerConfig.comments,
        dataAttributes: dataAttributes ?? defaultSanitizerConfig.dataAttributes,
        allowedURLSchemes: Object.freeze(allowedURLSchemes),
        idPrefix,
        urlAttributes,
        needsDomClobberingDenylist: elements.some(
            (element) =>
                element.attributes.includes("id") ||
                element.attributes.includes("name"),
        ),
    });
    const policy = createSanitizerPolicy(resolvedConfig);

    return {
        config: resolvedConfig,
        sanitizeHTML(html: string): string {
            if (typeof html !== "string") {
                throw new TypeError(
                    formatExpectedError(
                        "sanitizeHTML",
                        "html",
                        "a string",
                        html,
                    ),
                );
            }

            return sanitizeWithPolicy(html, policy);
        },
    };
}

/** Builds the kept-element list after removals and conflicts are applied. */
function buildElementPolicies({
    elementEntries,
    removedNames,
    unwrapNameSet,
    globalAttributes,
    removedAttributes,
}: {
    elementEntries: readonly {
        name: string;
        attributes: readonly string[];
        removeAttributes: readonly string[];
    }[];
    removedNames: ReadonlySet<string>;
    unwrapNameSet: ReadonlySet<string>;
    globalAttributes: ReadonlySet<string>;
    removedAttributes: ReadonlySet<string>;
}): ResolvedElementPolicyType[] {
    const attributesByName = new Map<string, Set<string>>();

    for (const entry of elementEntries) {
        if (removedNames.has(entry.name)) continue;
        if (unwrapNameSet.has(entry.name)) {
            throwRangeError(
                "config.replaceWithChildrenElements",
                "an element that is not also in config.elements",
                entry.name,
            );
        }
        if (alwaysRemovedElementSet.has(entry.name)) {
            throwRangeError(
                "config.elements",
                "an allowed element name",
                entry.name,
            );
        }

        let attributes = attributesByName.get(entry.name);
        if (attributes === undefined) {
            attributes = new Set(globalAttributes);
            attributesByName.set(entry.name, attributes);
        }
        for (const name of entry.attributes) attributes.add(name);
        for (const name of entry.removeAttributes) attributes.delete(name);
        for (const name of removedAttributes) attributes.delete(name);
    }

    return [...attributesByName.entries()]
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([name, attributes]) =>
            Object.freeze({
                name,
                attributes: Object.freeze([...attributes].sort()),
            }),
        );
}

/** Reads element entries, or the default when the field is omitted. */
function readElementEntries({
    value,
    path,
    fallback,
    allowAttributeLists,
}: {
    value: unknown;
    path: string;
    fallback: readonly SanitizerElementEntryType[];
    allowAttributeLists: boolean;
}): { name: string; attributes: string[]; removeAttributes: string[] }[] {
    const entries = value === undefined ? fallback : asArray(value, path);
    return entries.map((entry, index) =>
        readElementEntry(entry, `${path}[${index}]`, allowAttributeLists),
    );
}

/** Reads one element name and its optional attribute lists. */
function readElementEntry(
    value: unknown,
    path: string,
    allowAttributeLists: boolean,
): { name: string; attributes: string[]; removeAttributes: string[] } {
    if (typeof value === "string") {
        return {
            name: readElementName(value, path),
            attributes: [],
            removeAttributes: [],
        };
    }
    if (!isPlainObject(value)) {
        throwTypeError(path, "a string or an object with a name", value);
    }

    assertKnownKeys(value, allowedElementEntryKeys, path);
    const name = readOwnProperty(value, "name");
    if (typeof name !== "string") {
        throwTypeError(`${path}.name`, "a string", name);
    }
    const attributes = readOwnProperty(value, "attributes");
    const removeAttributes = readOwnProperty(value, "removeAttributes");
    if (
        !allowAttributeLists &&
        (attributes !== undefined || removeAttributes !== undefined)
    ) {
        throwTypeError(path, "an element name without attribute lists", value);
    }

    return {
        name: readElementName(name, `${path}.name`),
        attributes: readAttributeEntries(attributes, `${path}.attributes`, []),
        removeAttributes: readAttributeEntries(
            removeAttributes,
            `${path}.removeAttributes`,
            [],
        ),
    };
}

/** Reads attribute names, or the default when the field is omitted. */
function readAttributeEntries(
    value: unknown,
    path: string,
    fallback: readonly SanitizerAttributeEntryType[],
): string[] {
    const entries = value === undefined ? fallback : asArray(value, path);
    const names: string[] = [];
    const seen = new Set<string>();
    for (const [index, entry] of entries.entries()) {
        const name = readAttributeName(entry, `${path}[${index}]`);
        if (seen.has(name)) continue;
        seen.add(name);
        names.push(name);
    }
    return names;
}

/** Reads and checks one attribute name. */
function readAttributeName(value: unknown, path: string): string {
    const name = toASCIILowerCase(readNameString(value, path));
    if (!isAttributeName(name)) {
        throwRangeError(path, "a valid attribute name", name);
    }
    if (isForbiddenAttributeName(name) && !path.includes("removeAttributes")) {
        throwRangeError(path, "an allowed attribute name", name);
    }
    return name;
}

/** Reads and checks one element name. */
function readElementName(value: string, path: string): string {
    const name = toASCIILowerCase(value);
    if (!isElementName(name)) {
        throwRangeError(path, "a valid element name", name);
    }
    return name;
}

/** Reads schemes, lowercased, deduped, and sorted. */
function readSchemes(value: unknown, path: string): string[] {
    const entries =
        value === undefined
            ? defaultSanitizerConfig.allowedURLSchemes
            : asArray(value, path);
    const schemes = new Set<string>();
    for (const [index, entry] of entries.entries()) {
        if (typeof entry !== "string") {
            throwTypeError(`${path}[${index}]`, "a string", entry);
        }
        const scheme = toASCIILowerCase(entry);
        if (!isSchemeName(scheme)) {
            throwRangeError(
                `${path}[${index}]`,
                "a valid scheme name without a colon",
                entry,
            );
        }
        if (alwaysRejectedSchemeSet.has(scheme)) {
            throwRangeError(
                `${path}[${index}]`,
                "an allowed scheme name",
                scheme,
            );
        }
        schemes.add(scheme);
    }
    return [...schemes].sort();
}

/** Reads an optional boolean field. `undefined` means the default. */
function readBooleanField(
    record: Record<string, unknown>,
    key: string,
    path: string,
): boolean | undefined {
    const value = readOwnProperty(record, key);
    if (value === undefined) return undefined;
    if (typeof value !== "boolean") {
        throwTypeError(path, "a boolean", value);
    }
    return value;
}

/**
 * Reads `idPrefix`. `undefined` uses the default; `false` turns the
 * prefix off; a valid string is used as written.
 *
 * A string must be well-formed, contain no control characters, start
 * with a letter, use only ASCII letters, digits, hyphens, and
 * underscores, and end with a hyphen or underscore. Ending with a
 * hyphen or underscore stops a short prefix such as `"co"` from
 * leaving `id="config"` unprefixed. Rejecting NUL and lone surrogates
 * keeps `startsWith` in line with the values that are written after
 * invalid scalars become U+FFFD, so a second pass does not double a
 * rewritten prefix.
 */
function readIdPrefix(value: unknown, path: string): string | false {
    if (value === undefined) {
        return defaultSanitizerConfig.idPrefix;
    }
    if (value === false) {
        return false;
    }
    if (typeof value !== "string") {
        throwTypeError(path, "a string, or false", value);
    }
    if (!isValidIdPrefix(value)) {
        throwRangeError(path, validIdPrefixExpected, value);
    }
    return value;
}

/** The `idPrefix` rule described in {@link readIdPrefix}. */
const validIdPrefixExpected =
    "a well-formed prefix that starts with a letter, contains only ASCII letters, digits, hyphens, or underscores, and ends with a hyphen or underscore, or false";

const allowedIdPrefixPattern = /^[A-Za-z][A-Za-z0-9_-]*[-_]$/u;

/** Reports whether `value` contains a C0 or DEL control character. */
function containsControlCharacter(value: string): boolean {
    for (const char of value) {
        const code = char.charCodeAt(0);
        if (code <= 0x1f || code === 0x7f) {
            return true;
        }
    }
    return false;
}

/** Reports whether `value` is a usable `idPrefix` string. */
function isValidIdPrefix(value: string): boolean {
    return (
        value === value.toWellFormed() &&
        !containsControlCharacter(value) &&
        allowedIdPrefixPattern.test(value)
    );
}

/** Ensures `value` is an array and returns it. */
function asArray(value: unknown, path: string): readonly unknown[] {
    if (!Array.isArray(value)) throwTypeError(path, "an array", value);
    return value;
}

/** Reads a name from a string or `{ name }`. */
function readNameString(value: unknown, path: string): string {
    if (typeof value === "string") return value;
    if (!isPlainObject(value)) {
        throwTypeError(path, "a string or an object with a name", value);
    }
    assertKnownKeys(value, allowedAttributeEntryKeys, path);
    const name = readOwnProperty(value, "name");
    if (typeof name !== "string") {
        throwTypeError(`${path}.name`, "a string", name);
    }
    return name;
}

/**
 * Reads `key` only when it is an own property, so a value inherited
 * from `Object.prototype` cannot change the policy.
 */
function readOwnProperty(record: object, key: string): unknown {
    return Object.hasOwn(record, key)
        ? (record as Record<string, unknown>)[key]
        : undefined;
}

/** Throws when `record` has a key that is not in `allowed`. */
function assertKnownKeys(
    record: Record<string, unknown>,
    allowed: ReadonlySet<string>,
    path: string,
): void {
    for (const key of Object.keys(record)) {
        if (!allowed.has(key)) {
            throwTypeError(`${path}.${key}`, "a known option", key);
        }
    }
}

/** A non-null object that is not an array. */
function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** `style`, `srcdoc`, and any name that looks like an event handler. */
function isForbiddenAttributeName(name: string): boolean {
    return (
        name === "style" ||
        name === "srcdoc" ||
        (name.startsWith("on") && name.length > 2)
    );
}

/** ASCII letter, then letters, digits, or hyphen. */
function isElementName(name: string): boolean {
    return isName({ name, extraCharacters: "-" });
}

/** ASCII letter, then letters, digits, colon, dot, underscore, or hyphen. */
function isAttributeName(name: string): boolean {
    return isName({ name, extraCharacters: ":._-" });
}

/** ASCII letter, then letters, digits, plus, hyphen, or dot. No colon. */
function isSchemeName(name: string): boolean {
    return isName({ name, extraCharacters: "+.-" });
}

/**
 * Whether `name` is a non-empty ASCII token that starts with a letter.
 *
 * Lowercasing is ASCII-only, so a Kelvin sign is not a `k` and cannot
 * sneak past this check.
 */
function isName({
    name,
    extraCharacters,
}: {
    name: string;
    extraCharacters: string;
}): boolean {
    if (name.length === 0) return false;
    const first = name.charCodeAt(0);
    if (first < 97 || first > 122) return false;
    for (let index = 1; index < name.length; index += 1) {
        const character = name[index] as string;
        const isLetterOrDigit =
            (character >= "a" && character <= "z") ||
            (character >= "0" && character <= "9");
        if (!isLetterOrDigit && !extraCharacters.includes(character)) {
            return false;
        }
    }
    return true;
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

function throwTypeError(path: string, expected: string, value: unknown): never {
    throw new TypeError(
        formatExpectedError("createSanitizer", path, expected, value),
    );
}

function throwRangeError(
    path: string,
    expected: string,
    value: unknown,
): never {
    throw new RangeError(
        formatExpectedError("createSanitizer", path, expected, value),
    );
}
