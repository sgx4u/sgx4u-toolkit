import { defaultMaximumDepth } from "../constants/default-maximum-depth.constants.js";
import { extractJson } from "../extract-json/extract-json.js";
import { assertText } from "../utils/assert-json-options.util.js";
import { isStrictJson } from "../utils/is-strict-json.util.js";
import { readJsonValue } from "../utils/read-json-value.util.js";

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
 * repairJson('{a: 1,}'); // '{"a":1}'
 */
export function repairJson(text: string): string | undefined {
    assertText(text, "repairJson", "text");
    // Check the whole text before scanning for a bracket. A JSON string such
    // as `"["` contains `[` but is already one value. Extraction would treat
    // that bracket as the start of an array.
    const trimmedText = trimOuterWhitespace(text);
    if (trimmedText.length === 0) return undefined;
    if (isStrictJson(trimmedText)) return trimmedText;

    // With no object or array to extract, the whole text may still be one
    // repairable primitive, such as `True` or `'hello'`.
    const source = extractJson(text) ?? trimmedText;

    const read = readJsonValue(source, {
        mode: "repair",
        maximumDepth: defaultMaximumDepth,
        truncatedNumber: "keep",
        stopAfterValue: false,
    });
    if (!read.ok) return undefined;
    return JSON.stringify(read.value);
}

function trimOuterWhitespace(text: string): string {
    let start = 0;
    let end = text.length;
    while (start < end && isJsonWhitespace(text[start])) start += 1;
    while (end > start && isJsonWhitespace(text[end - 1])) end -= 1;
    return text.slice(start, end);
}

function isJsonWhitespace(character: string | undefined): boolean {
    return (
        character === " " ||
        character === "\n" ||
        character === "\r" ||
        character === "\t"
    );
}
