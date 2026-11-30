import { defaultMaximumDepth } from "../constants/default-maximum-depth.constants.js";
import { extractJSON } from "../extract-json/extract-json.js";
import { assertText } from "../utils/assert-json-options.util.js";
import { readJSONValue } from "../utils/read-json-value.util.js";

/**
 * Returns strict JSON text for model output, or `undefined` when it cannot.
 *
 * Already-valid JSON is returned unchanged, aside from surrounding whitespace,
 * so `JSON.parse` sees the same value. Everything else is extracted, repaired,
 * and serialized. Text with no object or array is repaired as one primitive.
 *
 * @param text - Model output, possibly wrapped in prose or a code fence.
 * @returns Strict JSON text, or `undefined` when no value can be repaired.
 * @throws {TypeError} When `text` is not a string.
 * @example
 * repairJSON('{a: 1,}'); // '{"a":1}'
 */
export function repairJSON(text: string): string | undefined {
    assertText(text, "repairJSON", "text");
    // Check the whole text before scanning for a bracket. A JSON string such
    // as `"["` contains `[` but is already one value. Extraction would treat
    // that bracket as the start of an array.
    const trimmedText = trimOuterWhitespace(text);
    if (trimmedText.length === 0) return undefined;
    if (isStrictJSON(trimmedText)) return trimmedText;

    // With no object or array to extract, the whole text may still be one
    // repairable primitive, such as `True` or `'hello'`.
    const source = extractJSON(text) ?? trimmedText;

    const read = readJSONValue(source, {
        mode: "repair",
        maximumDepth: defaultMaximumDepth,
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
