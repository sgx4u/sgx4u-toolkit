import { repairMaximumDepth } from "../constants/default-maximum-depth.constants.js";
import { extractJSON } from "../extract-json/extract-json.js";
import { assertText } from "../utils/assert-json-options.util.js";
import { readJSONValue } from "../utils/read-json-value.util.js";

/**
 * Returns strict JSON text for model output, or `undefined` when it cannot.
 *
 * Already-valid JSON is returned unchanged, aside from surrounding whitespace,
 * so `JSON.parse` sees the same value. Everything else is extracted, repaired,
 * and serialized.
 *
 * @param text - Model output, possibly wrapped in prose or a code fence.
 * @returns Strict JSON text, or `undefined` when no value can be repaired.
 * @throws {TypeError} When `text` is not a string.
 * @example
 * repairJSON('{a: 1,}'); // '{"a":1}'
 */
export function repairJSON(text: string): string | undefined {
    assertText(text);
    const extracted = extractJSON(text);
    // A JSON string, number, or literal has no `{` or `[`, so extraction
    // misses it. The whole text is still valid JSON and must be kept.
    const candidate =
        extracted === undefined ? trimOuterWhitespace(text) : extracted;
    if (candidate.length === 0) return undefined;

    const trimmed = trimOuterWhitespace(candidate);
    if (isStrictJSON(trimmed)) return trimmed;
    if (extracted === undefined) return undefined;

    const read = readJSONValue(trimmed, {
        mode: "repair",
        maximumDepth: repairMaximumDepth,
        truncatedNumber: "keep",
        stopAfterValue: false,
    });
    if (!read.ok) return undefined;
    return JSON.stringify(read.value);
}

function isStrictJSON(text: string): boolean {
    try {
        JSON.parse(text);
        return true;
    } catch {
        return false;
    }
}

function trimOuterWhitespace(text: string): string {
    let start = 0;
    let end = text.length;
    while (start < end && isJSONWhitespace(text[start])) start += 1;
    while (end > start && isJSONWhitespace(text[end - 1])) end -= 1;
    return text.slice(start, end);
}

function isJSONWhitespace(character: string | undefined): boolean {
    return (
        character === " " ||
        character === "\n" ||
        character === "\r" ||
        character === "\t"
    );
}
