import { parseLLMJSON } from "../parse-llm-json/parse-llm-json.js";
import type { ParseLLMJSONOptions } from "../parse-llm-json/parse-llm-json.type.js";
import {
    assertBooleanOption,
    assertMaximumDepth,
    assertOptionsObject,
    assertSchema,
} from "../utils/assert-json-options.util.js";
import type {
    CreateLLMJSONOptions,
    LLMJSONInstance,
} from "./create-llm-json.type.js";

/**
 * Returns `parseLLMJSON` with `schema`, `repair`, `partial`, and `maximumDepth` bound in.
 *
 * A defined field on a later call replaces the stored default for that
 * call. An omitted field, or one set to `undefined`, keeps the stored
 * default. Two instances do not share option objects, and creating one
 * does not change `parseLLMJSON` imported from the package root.
 *
 * @param options - Defaults. Every field is optional.
 * @returns An object whose `parseLLMJSON` uses those defaults.
 * @throws {TypeError} When `options` is not an object, a flag is not a boolean, or `schema` is not a Standard Schema.
 * @throws {RangeError} When `maximumDepth` is not an integer greater than or equal to 1.
 * @example
 * await createLLMJSON({ partial: true }).parseLLMJSON({ text: '{"a": 12' });
 * // { value: {}, complete: false, issues: [] }
 */
export function createLLMJSON<Output = unknown>(
    options?: CreateLLMJSONOptions<Output>,
): LLMJSONInstance<Output> {
    assertOptionsObject(options, "createLLMJSON", "options");
    const source = options ?? {};
    assertSchema(source.schema, "createLLMJSON", "options.schema");
    assertBooleanOption(source.repair, "createLLMJSON", "options.repair");
    assertBooleanOption(source.partial, "createLLMJSON", "options.partial");
    const maximumDepth = assertMaximumDepth(
        source.maximumDepth,
        "createLLMJSON",
        "options.maximumDepth",
    );
    const repair = source.repair ?? true;
    const partial = source.partial ?? false;
    const schema = source.schema;

    return {
        parseLLMJSON(callOptions: ParseLLMJSONOptions<Output>) {
            const overrides: ParseLLMJSONOptions<Output> = {
                text: callOptions.text,
                repair: callOptions.repair ?? repair,
                partial: callOptions.partial ?? partial,
                maximumDepth: callOptions.maximumDepth ?? maximumDepth,
            };
            const selectedSchema = callOptions.schema ?? schema;
            if (selectedSchema !== undefined) overrides.schema = selectedSchema;
            return parseLLMJSON(overrides);
        },
    };
}
