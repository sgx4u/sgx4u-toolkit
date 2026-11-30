import { repairMaximumDepth } from "../constants/default-maximum-depth.constants.js";
import { assertText } from "../utils/assert-json-options.util.js";
import { readJSONValue } from "../utils/read-json-value.util.js";

/**
 * Returns the first JSON object or array in `text`, including a truncated one.
 *
 * A ` ```json ` fence wins over an untagged fence, and either fence wins over
 * a `{` or `[` in the surrounding prose. The slice is the model's text, not
 * a repaired document.
 *
 * @param text - Model output that may wrap a JSON value in prose or a fence.
 * @returns The slice, or `undefined` when no object or array starts.
 * @throws {TypeError} When `text` is not a string.
 * @example
 * extractJSON('Sure ```json\\n{"a":1}\\n```'); // '{"a":1}'
 */
export function extractJSON(text: string): string | undefined {
    assertText(text);
    const fenced = extractFromCodeFence(text);
    if (fenced !== undefined) return fenced;
    return extractFirstSpan(text);
}

function extractFromCodeFence(text: string): string | undefined {
    let untagged: string | undefined;
    let searchFrom = 0;
    while (searchFrom < text.length) {
        const open = text.indexOf("```", searchFrom);
        if (open < 0) break;

        let cursor = open + 3;
        let language = "";
        while (
            cursor < text.length &&
            isLanguageCharacter(text.charAt(cursor))
        ) {
            language += text.charAt(cursor);
            cursor += 1;
        }
        if (text[cursor] === "\r") cursor += 1;
        if (text[cursor] === "\n") {
            cursor += 1;
        } else {
            while (text[cursor] === " ") cursor += 1;
        }

        const close = text.indexOf("```", cursor);
        const contentEnd = close < 0 ? text.length : close;
        const content = text.slice(cursor, contentEnd);
        const span = extractFirstSpan(content);
        const normalizedLanguage = language.toLowerCase();
        if (span !== undefined && normalizedLanguage === "json") return span;
        if (
            span !== undefined &&
            normalizedLanguage.length === 0 &&
            untagged === undefined
        ) {
            untagged = span;
        }
        searchFrom = close < 0 ? text.length : close + 3;
    }
    return untagged;
}

function extractFirstSpan(text: string): string | undefined {
    let searchFrom = 0;
    while (searchFrom < text.length) {
        const start = findBracket(text, searchFrom);
        if (start < 0) return undefined;

        const read = readJSONValue(
            text,
            {
                mode: "repair",
                maximumDepth: repairMaximumDepth,
                truncatedNumber: "keep",
                stopAfterValue: true,
            },
            start,
        );
        if (read.ok) return text.slice(start, read.endIndex);

        const next = Math.max(start + 1, read.index);
        searchFrom = next === searchFrom ? searchFrom + 1 : next;
    }
    return undefined;
}

function findBracket(text: string, fromIndex: number): number {
    for (let index = fromIndex; index < text.length; index += 1) {
        const character = text[index];
        if (character === "{" || character === "[") return index;
    }
    return -1;
}

function isLanguageCharacter(character: string): boolean {
    if (character.length === 0) return false;
    const code = character.charCodeAt(0);
    return (
        (code >= 65 && code <= 90) ||
        (code >= 97 && code <= 122) ||
        (code >= 48 && code <= 57) ||
        character === "+" ||
        character === "-" ||
        character === "#" ||
        character === "."
    );
}
