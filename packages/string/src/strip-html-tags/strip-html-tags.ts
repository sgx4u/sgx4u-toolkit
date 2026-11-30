import { readStringCall } from "../utils/read-call.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import type { StripHTMLTagsOptionsType } from "./strip-html-tags.type.js";

/** One tag the scanner accepted. */
type ParsedTagType = {
    /** The lowercase tag name, without `<` or `/`. */
    name: string;
    /** The original slice, including brackets and attributes. */
    raw: string;
    /** Index just after the closing `>`. */
    end: number;
};

/**
 * Removes HTML tags with a single left-to-right scan.
 *
 * Comments that start with `<!--` and end with `-->` are removed. A tag
 * is `<`, an optional `/`, an ASCII letter, a short name, then attributes
 * up to the next `>` that is not inside quotes. Listed names are kept,
 * compared after lowercasing. Every other recognized tag is removed. Text
 * between tags is kept, including the text inside `script`. An unclosed
 * comment or tag is left in place.
 *
 * This is not protection against script injection. A caller who renders
 * untrusted HTML needs a dedicated HTML sanitizer. The input is not
 * changed.
 *
 * @param value - Text that may contain tags.
 */
export function stripHTMLTags(value: string): string;
/**
 * @returns The scanned text, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `allowedTags` is present and is not an array of strings.
 */
export function stripHTMLTags(
    options: StripHTMLTagsOptionsType,
): string | undefined;
/** @returns The scanned text, or `undefined` when the text is not a string. */
export function stripHTMLTags(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readStripHTMLTagsOptions,
    });
    if (resolved === undefined) return undefined;

    return scanTags({
        value: resolved.value,
        allowedTags: resolved.options.allowedTags,
    });
}

/**
 * @param record - The options object, or an empty object for a bare string.
 * @returns The lowercase names that should be kept.
 */
function readStripHTMLTagsOptions(record: Record<string, unknown>): {
    allowedTags: ReadonlySet<string>;
} {
    return { allowedTags: readAllowedTags(record.allowedTags) };
}

/** @returns A set of lowercase names. An omitted option is an empty set. */
function readAllowedTags(value: unknown): ReadonlySet<string> {
    if (value === undefined) return new Set();
    if (!Array.isArray(value)) {
        throw new TypeError(
            formatExpectedError(
                "stripHTMLTags",
                "allowedTags",
                "an array",
                value,
            ),
        );
    }

    const names = new Set<string>();
    for (let index = 0; index < value.length; index += 1) {
        const entry = value[index];
        if (typeof entry !== "string") {
            throw new TypeError(
                formatExpectedError(
                    "stripHTMLTags",
                    `allowedTags[${index}]`,
                    "a string",
                    entry,
                ),
            );
        }

        names.add(entry.toLocaleLowerCase("en"));
    }

    return names;
}

/**
 * @param allowedTags - Lowercase names to copy through.
 * @returns The scanned text.
 */
function scanTags({
    value,
    allowedTags,
}: {
    value: string;
    allowedTags: ReadonlySet<string>;
}): string {
    let result = "";
    let index = 0;
    while (index < value.length) {
        if (value.startsWith("<!--", index)) {
            const end = value.indexOf("-->", index + 4);
            if (end === -1) {
                result += value.slice(index);
                break;
            }
            index = end + 3;
            continue;
        }

        if (value[index] === "<") {
            const tag = readTag({ value, start: index });
            if (tag !== undefined) {
                if (allowedTags.has(tag.name)) {
                    result += tag.raw;
                }
                index = tag.end;
                continue;
            }
        }
        result += value.charAt(index);
        index += 1;
    }

    return result;
}

/** @returns The tag, or `undefined` when `<` does not open a finished tag. */
function readTag({
    value,
    start,
}: {
    value: string;
    start: number;
}): ParsedTagType | undefined {
    let index = start + 1;
    if (value[index] === "/") {
        index += 1;
    }

    const nameStart = index;
    if (!isASCIILetter(value.charAt(index))) return undefined;

    index += 1;
    while (index < value.length && isTagNameCharacter(value.charAt(index))) {
        index += 1;
    }

    const name = value.slice(nameStart, index).toLocaleLowerCase("en");
    let quote = "";
    while (index < value.length) {
        const character = value.charAt(index);
        if (quote.length > 0) {
            if (character === quote) {
                quote = "";
            }
            index += 1;
            continue;
        }

        if (character === '"' || character === "'") {
            quote = character;
            index += 1;
            continue;
        }

        if (character === ">") {
            return {
                name,
                raw: value.slice(start, index + 1),
                end: index + 1,
            };
        }
        index += 1;
    }

    return undefined;
}

/** @returns `true` for ASCII `A`–`Z` and `a`–`z`. */
function isASCIILetter(character: string): boolean {
    return (
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z")
    );
}

/** @returns `true` for a letter, digit, hyphen, or colon. */
function isTagNameCharacter(character: string): boolean {
    return (
        isASCIILetter(character) ||
        (character >= "0" && character <= "9") ||
        character === "-" ||
        character === ":"
    );
}
