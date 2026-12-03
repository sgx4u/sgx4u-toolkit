import type {
    LlmJsonResult,
    ParseLlmJsonOptions,
} from "../parse-llm-json/parse-llm-json.type.js";
import type { StandardSchemaV1 } from "../types/standard-schema.type.js";

/**
 * Defaults stored by `createLlmJson`.
 *
 * A defined field on a later call replaces the stored default for that
 * call. An omitted field, or one set to `undefined`, keeps the stored
 * default. Instances do not share objects, and nothing is written to
 * module state.
 */
export type CreateLlmJsonOptions<Output> = {
    /**
     * Standard Schema checked after a value is read.
     *
     * @defaultValue omitted
     */
    schema?: StandardSchemaV1<unknown, Output>;

    /**
     * Repair quotes, commas, comments, literals, and missing closers.
     *
     * @defaultValue true
     */
    repair?: boolean;

    /**
     * Drop a lexically complete number that still touches the end of the text.
     *
     * This applies while repairing. With `repair: false`, a partial value is
     * read only when this is `true`; otherwise truncated text returns
     * `undefined`.
     *
     * @defaultValue false
     */
    partial?: boolean;

    /**
     * Deepest container nesting that is still parsed.
     *
     * @defaultValue 512
     */
    maximumDepth?: number;
};

/** `parseLlmJson` with the defaults from `createLlmJson` already applied. */
export type LlmJsonInstance<Output> = {
    parseLlmJson: (
        options: ParseLlmJsonOptions<Output>,
    ) => Promise<LlmJsonResult<Output> | undefined>;
};
