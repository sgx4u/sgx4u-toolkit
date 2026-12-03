import { parseLlmJson } from "../parse-llm-json/parse-llm-json.js";
import type { ParseLlmJsonOptions } from "../parse-llm-json/parse-llm-json.type.js";
import {
    assertBooleanOption,
    assertMaximumDepth,
    assertOptionsObject,
    assertSchema,
} from "../utils/assert-json-options.util.js";
import type {
    CreateLlmJsonOptions,
    LlmJsonInstance,
} from "./create-llm-json.type.js";

/**
 * Returns `parseLlmJson` with `schema`, `repair`, `partial`, and `maximumDepth` bound in.
 *
 * A defined field on a later call replaces the stored default for that
 * call. An omitted field, or one set to `undefined`, keeps the stored
 * default. Two instances do not share option objects, and creating one
 * does not change `parseLlmJson` imported from the package root.
 *
 * @param options - Defaults. Every field is optional.
 * @returns An object whose `parseLlmJson` uses those defaults.
 * @throws {TypeError} When `options` is not an object, a flag is not a boolean, or `schema` is not a Standard Schema.
 * @throws {RangeError} When `maximumDepth` is not an integer greater than or equal to 1.
 * @example
 * await createLlmJson({ partial: true }).parseLlmJson({ text: '{"a": 12' });
 * // { value: {}, complete: false, issues: [] }
 */
export function createLlmJson<Output = unknown>(
    options?: CreateLlmJsonOptions<Output>,
): LlmJsonInstance<Output> {
    assertOptionsObject(options, "createLlmJson", "options");
    const source = options ?? {};
    assertSchema(source.schema, "createLlmJson", "options.schema");
    assertBooleanOption(source.repair, "createLlmJson", "options.repair");
    assertBooleanOption(source.partial, "createLlmJson", "options.partial");
    const maximumDepth = assertMaximumDepth(
        source.maximumDepth,
        "createLlmJson",
        "options.maximumDepth",
    );
    const repair = source.repair ?? true;
    const partial = source.partial ?? false;
    const schema = source.schema;

    return {
        parseLlmJson(callOptions: ParseLlmJsonOptions<Output>) {
            const overrides: ParseLlmJsonOptions<Output> = {
                text: callOptions.text,
                repair: callOptions.repair ?? repair,
                partial: callOptions.partial ?? partial,
                maximumDepth: callOptions.maximumDepth ?? maximumDepth,
            };
            const selectedSchema = callOptions.schema ?? schema;
            if (selectedSchema !== undefined) overrides.schema = selectedSchema;
            return parseLlmJson(overrides);
        },
    };
}
