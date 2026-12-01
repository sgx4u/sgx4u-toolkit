import {
    html4EntityNames,
    html5NamedCharacters,
    html5OptionalSemicolon,
} from "../data/html-named-characters.data.js";
import type { HtmlEntityLevelType } from "../escape-html-entities/escape-html-entities.type.js";
import { readEnum } from "./assertions.util.js";
import { readStringCall } from "./read-call.util.js";

const htmlEntityLevels = ["xml", "html4", "html5"] as const;

const xmlNames: Readonly<Record<string, string>> = {
    "&": "amp",
    "<": "lt",
    ">": "gt",
    '"': "quot",
    "'": "apos",
};

/** Characters that are escaped even when the active level has no name. */
const alwaysEscaped = new Set<string>(["&", "<", ">", '"', "'"]);

const xmlNamesMap: ReadonlyMap<string, string> = new Map(
    Object.entries(xmlNames),
);

let html5Names: Map<string, string> | undefined;
let html4Names: Map<string, string> | undefined;
let html4NameSet: Set<string> | undefined;
let optionalSemicolon: Set<string> | undefined;
let longestOptionalNameLength: number | undefined;

/**
 * Reads a `level` option.
 *
 * @param fallback - Level used when `value` is omitted.
 * @throws {@link TypeError} When `value` is present and is not a string.
 * @throws {@link RangeError} When `value` is not `xml`, `html4`, or `html5`.
 */
export function readHtmlEntityLevel({
    value,
    fallback,
    functionName,
}: {
    value: unknown;
    fallback: HtmlEntityLevelType;
    functionName: string;
}): HtmlEntityLevelType {
    return readEnum({
        name: "level",
        value,
        allowed: htmlEntityLevels,
        fallback,
        functionName,
    });
}

/**
 * Escapes `value` at `level`.
 *
 * Named characters come from the level's map, built on the first escape
 * that needs it. A character that must be escaped and has no name becomes
 * a decimal reference such as `&#39;`. Other characters are copied.
 */
export function escapeHTMLText({
    value,
    level,
}: {
    value: string;
    level: HtmlEntityLevelType;
}): string {
    const names = namesForLevel(level);
    let escaped = "";
    for (const character of value) {
        const name = names.get(character);
        if (name !== undefined) {
            escaped += `&${name};`;
            continue;
        }

        if (alwaysEscaped.has(character)) {
            const codePoint = character.codePointAt(0) as number;
            escaped += `&#${codePoint};`;
            continue;
        }
        escaped += character;
    }

    return escaped;
}

/**
 * Escapes a string call at `fallback` unless the call sets `level`.
 *
 * A non-string returns `undefined`. Option checks still run.
 *
 * @param fallback - Level used when the call omits `level`.
 * @throws {@link TypeError} When `level` is present and is not a string.
 * @throws {@link RangeError} When `level` is not a known level.
 */
export function escapeHTMLCall({
    valueOrOptions,
    fallback,
    functionName,
}: {
    valueOrOptions: unknown;
    fallback: HtmlEntityLevelType;
    functionName: string;
}): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            level: readHtmlEntityLevel({
                value: record.level,
                fallback,
                functionName,
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    return escapeHTMLText({
        value: resolved.value,
        level: resolved.options.level,
    });
}

/**
 * Decodes a string call at `fallback` unless the call sets `level`.
 *
 * @param fallback - Level used when the call omits `level`.
 * @returns The decoded text, or `undefined` when the text is not a string.
 * @throws {@link TypeError} When `level` is present and is not a string.
 * @throws {@link RangeError} When `level` is not a known level.
 */
export function unescapeHTMLCall({
    valueOrOptions,
    fallback,
    functionName,
}: {
    valueOrOptions: unknown;
    fallback: HtmlEntityLevelType;
    functionName: string;
}): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            level: readHtmlEntityLevel({
                value: record.level,
                fallback,
                functionName,
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    return unescapeHTMLText({
        value: resolved.value,
        level: resolved.options.level,
    });
}

/**
 * Decodes character references in `value` at `level`.
 *
 * Named references may omit the semicolon when the name is in the HTML
 * optional-semicolon list and the level allows that name. When the letters
 * before a semicolon are not a name, the longest such legacy name at their
 * start is used, so `&notit;` becomes `¬it;`. Decimal and hexadecimal
 * numeric references may omit the semicolon and are decoded as browsers
 * decode them: zero, a surrogate, or a value above `U+10FFFF` becomes
 * `U+FFFD`, and `0x80` to `0x9F` are read as Windows-1252. An unknown
 * reference is left in place.
 *
 * @param level - Which names are recognized.
 * @param isAttributeValue - Applies the HTML attribute-value rule: a name
 * without its semicolon stays as text when `=` or an ASCII letter or digit
 * follows it, so `?a=1&copy=2` keeps `&copy`.
 */
export function unescapeHTMLText({
    value,
    level,
    isAttributeValue = false,
}: {
    value: string;
    level: HtmlEntityLevelType;
    isAttributeValue?: boolean;
}): string {
    let decoded = "";
    for (let index = 0; index < value.length;) {
        if (value.charAt(index) !== "&") {
            decoded += value.charAt(index);
            index += 1;
            continue;
        }

        const reference = readReference({
            value,
            index,
            level,
            isAttributeValue,
        });
        if (reference === undefined) {
            decoded += "&";
            index += 1;
            continue;
        }
        decoded += reference.text;
        index = reference.nextIndex;
    }

    return decoded;
}

/**
 * The character-to-name map for `level`.
 *
 * The HTML maps are built on first use. The XML map is the five names.
 */
function namesForLevel(
    level: HtmlEntityLevelType,
): ReadonlyMap<string, string> {
    if (level === "xml") return xmlNamesMap;
    if (level === "html4") {
        html4Names ??= buildReverseMap(html4EntityNames);
        return html4Names;
    }
    html5Names ??= buildReverseMap(Object.keys(html5NamedCharacters));

    return html5Names;
}

/**
 * Builds a character-to-name map from `names`.
 *
 * Names that expand to more than one code point are skipped. When several
 * names share a character, the shortest name wins, then an all-lowercase
 * name, then the earlier name in code-point order.
 *
 * @param names - Entity names without the leading ampersand.
 */
function buildReverseMap(names: readonly string[]): Map<string, string> {
    const map = new Map<string, string>();
    for (const name of names) {
        const characters = html5NamedCharacters[name];
        if (characters === undefined || Array.from(characters).length !== 1) {
            continue;
        }

        const current = map.get(characters);
        if (current === undefined || preferName({ candidate: name, current })) {
            map.set(characters, name);
        }
    }

    return map;
}

/**
 * Whether `candidate` should replace `current` as the name for a character.
 *
 * @param current - The name already stored.
 */
function preferName({
    candidate,
    current,
}: {
    candidate: string;
    current: string;
}): boolean {
    if (candidate.length !== current.length) {
        return candidate.length < current.length;
    }

    const candidateLower = candidate === candidate.toLowerCase();
    const currentLower = current === current.toLowerCase();
    if (candidateLower !== currentLower) return candidateLower;

    return candidate < current;
}

/** One decoded reference and the index just after it. */
type DecodedReferenceType = {
    /** The replacement text. It may be more than one character. */
    text: string;
    /** Index in the source at which scanning should resume. */
    nextIndex: number;
};

/**
 * Reads one character reference that starts at `index`.
 *
 * @param level - Which names are recognized.
 * @param isAttributeValue - Whether the attribute-value rule applies.
 * @returns The reference, or `undefined` when the text is not one.
 */
function readReference({
    value,
    index,
    level,
    isAttributeValue,
}: {
    value: string;
    index: number;
    level: HtmlEntityLevelType;
    isAttributeValue: boolean;
}): DecodedReferenceType | undefined {
    const rest = value.slice(index + 1);
    const numeric = readNumericReference(rest);
    if (numeric !== undefined) {
        return {
            text: numeric.text,
            nextIndex: index + 1 + numeric.consumed,
        };
    }

    return readNamedReference({ rest, index, level, isAttributeValue });
}

/** A numeric reference and how many characters of the body it consumed. */
type NumericReferenceType = {
    /** The decoded character. */
    text: string;
    /** Characters consumed after the ampersand, including a semicolon. */
    consumed: number;
};

/**
 * Reads a decimal or hexadecimal numeric reference.
 *
 * @returns The character, or `undefined` when the text is not numeric.
 */
function readNumericReference(rest: string): NumericReferenceType | undefined {
    const match = /^#(?:[xX]([0-9A-Fa-f]+)|([0-9]+));?/u.exec(rest);
    if (match === null) return undefined;

    const [reference, hexadecimal, decimal] = match;
    const codePoint =
        hexadecimal === undefined
            ? Number(decimal)
            : Number.parseInt(hexadecimal, 16);

    return {
        text: numericCharacter(codePoint),
        consumed: reference.length,
    };
}

/**
 * Windows-1252 characters for the C1 code points `0x80` to `0x9F`, as the
 * HTML specification remaps them. A gap leaves the code point unchanged.
 */
const windows1252Characters =
    "\u20ac\u0081\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\u008d\u017d\u008f" +
    "\u0090\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\u009d\u017e\u0178";

/**
 * The character a numeric reference to `codePoint` stands for.
 *
 * Follows the numeric character reference end state of the HTML
 * specification: zero, a surrogate, or a value above `U+10FFFF` becomes
 * `U+FFFD`, and `0x80` to `0x9F` are read as Windows-1252. Noncharacters
 * and other controls are kept.
 *
 * @param codePoint - A non-negative integer, possibly past the safe range.
 */
function numericCharacter(codePoint: number): string {
    if (
        codePoint === 0 ||
        codePoint > 0x10ffff ||
        (codePoint >= 0xd800 && codePoint <= 0xdfff)
    ) {
        return "\ufffd";
    }
    if (codePoint >= 0x80 && codePoint <= 0x9f) {
        return windows1252Characters.charAt(codePoint - 0x80);
    }

    return String.fromCodePoint(codePoint);
}

/**
 * Reads a named character reference.
 *
 * @param level - Which names are recognized.
 * @param isAttributeValue - Whether a name without its semicolon is kept
 * as text when `=` or an ASCII letter or digit follows it.
 * @returns The reference, or `undefined` when the name is not allowed.
 */
function readNamedReference({
    rest,
    index,
    level,
    isAttributeValue,
}: {
    rest: string;
    index: number;
    level: HtmlEntityLevelType;
    isAttributeValue: boolean;
}): DecodedReferenceType | undefined {
    const matched = /^([A-Za-z][A-Za-z0-9]*)/u.exec(rest);
    if (matched === null) return undefined;

    const raw = matched[1] as string;
    if (rest.charAt(raw.length) === ";") {
        const text = replacementFor({ name: raw, level });
        if (text !== undefined) {
            return { text, nextIndex: index + 1 + raw.length + 1 };
        }
    }

    // A full name was not matched, so HTML falls back to the longest
    // legacy name at the start: `&notit;` reads as `&not` then `it;`.
    const optional = longestOptionalReference({ raw, level });
    if (optional === undefined) return undefined;
    if (
        isAttributeValue &&
        /^[=A-Za-z0-9]/u.test(rest.charAt(optional.name.length))
    ) {
        return undefined;
    }

    return { text: optional.text, nextIndex: index + 1 + optional.name.length };
}

/**
 * The longest prefix of `raw` that may omit its semicolon.
 *
 * @param level - Which names are recognized.
 * @returns The prefix and its replacement, or `undefined` when none is allowed.
 */
function longestOptionalReference({
    raw,
    level,
}: {
    raw: string;
    level: HtmlEntityLevelType;
}): { name: string; text: string } | undefined {
    const optional = optionalSemicolonNames();
    // No legacy name is longer than six letters, so a long run of letters
    // only needs its first few prefixes checked, not one per letter.
    longestOptionalNameLength ??= Math.max(
        ...html5OptionalSemicolon.map((name) => name.length),
    );
    const longestLength = Math.min(raw.length, longestOptionalNameLength);
    for (let length = longestLength; length > 0; length -= 1) {
        const prefix = raw.slice(0, length);
        if (!optional.has(prefix)) continue;

        const text = replacementFor({ name: prefix, level });
        if (text !== undefined) return { name: prefix, text };
    }

    return undefined;
}

/**
 * The replacement for `name` when `level` allows it.
 *
 * @param name - An entity name without the ampersand.
 * @param level - Which names are recognized.
 * @returns The replacement, or `undefined` when the name is not allowed.
 */
function replacementFor({
    name,
    level,
}: {
    name: string;
    level: HtmlEntityLevelType;
}): string | undefined {
    if (!nameAllowed({ name, level })) return undefined;

    return html5NamedCharacters[name];
}

/**
 * Whether `level` recognizes `name`.
 *
 * @returns `true` when the name may be unescaped.
 */
function nameAllowed({
    name,
    level,
}: {
    name: string;
    level: HtmlEntityLevelType;
}): boolean {
    if (level === "xml") {
        return (
            name === "amp" ||
            name === "lt" ||
            name === "gt" ||
            name === "quot" ||
            name === "apos"
        );
    }

    if (level === "html4") {
        html4NameSet ??= new Set(html4EntityNames);
        return html4NameSet.has(name);
    }

    return Object.hasOwn(html5NamedCharacters, name);
}

/**
 * The HTML names that may omit a trailing semicolon.
 *
 * Built on first use.
 */
function optionalSemicolonNames(): Set<string> {
    optionalSemicolon ??= new Set(html5OptionalSemicolon);
    return optionalSemicolon;
}
