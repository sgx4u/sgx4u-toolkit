import { extractJSON } from "../extract-json/extract-json.js";
import type { DeepPartial } from "../types/deep-partial.type.js";
import type { StandardSchemaV1 } from "../types/standard-schema.type.js";
import {
    assertBooleanOption,
    assertMaximumDepth,
    assertOptionsObject,
    assertSchema,
    assertText,
    validateWithSchema,
} from "../utils/assert-json-options.util.js";
import { isStrictJSON } from "../utils/is-strict-json.util.js";
import { readJSONValue } from "../utils/read-json-value.util.js";
import type {
    LLMJSONResult,
    ParseLLMJSONOptions,
} from "./parse-llm-json.type.js";

/**
 * Extracts JSON from model output, repairs it, and validates it.
 *
 * @param options - `text` plus `schema`, `repair`, `partial`, and `maximumDepth`.
 * @returns The value, whether the model finished it, and schema issues. `undefined` when no JSON value can be read.
 * @throws {TypeError} When `text` is not a string, an option has the wrong type, or `schema` is not a Standard Schema.
 * @throws {RangeError} When `maximumDepth` is not an integer greater than or equal to 1.
 * @example
 * await parseLLMJSON({ text: '```json\\n{"a":1}\\n```' });
 * // { value: { a: 1 }, complete: true, issues: [] }
 */
export async function parseLLMJSON<Output = unknown>(
    options: ParseLLMJSONOptions<Output>,
): Promise<LLMJSONResult<Output> | undefined> {
    assertOptionsObject(options, "parseLLMJSON", "options");
    assertText(options.text, "parseLLMJSON", "options.text");
    assertSchema(options.schema, "parseLLMJSON", "options.schema");
    assertBooleanOption(options.repair, "parseLLMJSON", "options.repair");
    assertBooleanOption(options.partial, "parseLLMJSON", "options.partial");
    const maximumDepth = assertMaximumDepth(
        options.maximumDepth,
        "parseLLMJSON",
        "options.maximumDepth",
    );
    const repair = options.repair ?? true;
    const partial = options.partial ?? false;

    // Check the whole text before scanning for a bracket. A JSON string such
    // as `"["` contains `[` but is already one value. Extraction would treat
    // that bracket as the start of an array. Text with no object or array is
    // still read whole, so a root primitive such as `42` or `True` is a value.
    const source = isStrictJSON(options.text)
        ? options.text
        : (extractJSON(options.text) ?? options.text);

    const read = readJSONValue(source, {
        mode: repair ? "repair" : "strict",
        maximumDepth,
        truncatedNumber: partial ? "drop" : "keep",
        stopAfterValue: false,
    });
    if (!read.ok) return undefined;
    if (!repair && !partial && !read.complete) return undefined;

    // Depth was checked by the scan. Native parse is used only when the
    // source is already strict JSON, so `__proto__` matches JSON.parse.
    let value = read.complete ? parseStrictOr(source, read.value) : read.value;

    const issues = await schemaIssues(options.schema, value);
    if (issues !== undefined) {
        value = issues.value;
    }
    const schemaIssuesList = issues?.issues ?? [];
    const complete = read.complete;

    if (complete && schemaIssuesList.length === 0) {
        return {
            value: value as Output,
            complete: true,
            issues: [],
        };
    }

    return {
        value: value as DeepPartial<Output>,
        complete,
        issues: schemaIssuesList,
    };
}

/** `JSON.parse(text)`, or `fallback` when a repaired slice is not strict JSON. */
function parseStrictOr(text: string, fallback: unknown): unknown {
    try {
        return JSON.parse(text);
    } catch {
        return fallback;
    }
}

async function schemaIssues<Output>(
    schema: ParseLLMJSONOptions<Output>["schema"],
    value: unknown,
): Promise<
    { value: unknown; issues: readonly StandardSchemaV1.Issue[] } | undefined
> {
    if (schema === undefined) return undefined;
    const validated = await validateWithSchema(schema, value);
    if (validated.ok) return { value: validated.value, issues: [] };
    return { value, issues: validated.issues };
}
