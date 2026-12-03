import {
    assertMaximumDepth,
    assertOptionsObject,
    assertText,
    assertTruncatedNumber,
} from "../utils/assert-json-options.util.js";
import { readJsonValue } from "../utils/read-json-value.util.js";
import type {
    ParsePartialJsonOptions,
    ParsePartialJsonResult,
} from "./parse-partial-json.type.js";

/**
 * Parses JSON that may be cut off at any point.
 *
 * @param text - Strict JSON text, possibly truncated. Repair is not applied.
 * @param options - `maximumDepth` and `truncatedNumber`. Omitted fields use the defaults.
 * @returns The value, or `undefined` when `text` is empty or malformed rather than merely incomplete.
 * @throws {TypeError} When `text` is not a string, `options` is not an object, or `truncatedNumber` is not `"drop"` or `"keep"`.
 * @throws {RangeError} When `maximumDepth` is not an integer greater than or equal to 1.
 * @example
 * parsePartialJson('{"a": 12'); // { value: {}, complete: false, truncatedAt: "/a" }
 */
export function parsePartialJson(
    text: string,
    options?: ParsePartialJsonOptions,
): ParsePartialJsonResult | undefined {
    assertText(text, "parsePartialJson", "text");
    assertOptionsObject(options, "parsePartialJson", "options");
    const optionRecord = options ?? {};
    const maximumDepth = assertMaximumDepth(
        optionRecord.maximumDepth,
        "parsePartialJson",
        "options.maximumDepth",
    );
    const truncatedNumber = assertTruncatedNumber(
        optionRecord.truncatedNumber,
        "parsePartialJson",
        "options.truncatedNumber",
    );

    const read = readJsonValue(text, {
        mode: "strict",
        maximumDepth,
        truncatedNumber,
        stopAfterValue: false,
    });
    if (!read.ok) return undefined;

    if (read.complete) {
        // The iterative scan already accepted the text and its depth. Native
        // parse matches JSON number and key rules exactly, including own
        // `"__proto__"` properties. A complete strict scan is valid JSON, so
        // this parse cannot throw.
        return { value: JSON.parse(text), complete: true };
    }

    return {
        value: read.value,
        complete: false,
        truncatedAt: read.truncatedAt,
    };
}
