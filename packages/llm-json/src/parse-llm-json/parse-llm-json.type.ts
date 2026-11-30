import type { DeepPartial } from "../types/deep-partial.type.js";
import type { StandardSchemaV1 } from "../types/standard-schema.type.js";

/**
 * Options for one `parseLLMJSON` call.
 */
export interface ParseLLMJSONOptions<Output> {
    /** Model output that may wrap JSON in prose or a code fence. */
    text: string;

    /**
     * Standard Schema checked after a value is read.
     *
     * Omitted means the value is not validated. `issues` is then empty.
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
}

/**
 * A parsed model value.
 *
 * `value` is `Output` when `complete` is true and `issues` is empty.
 * Otherwise it is a deep partial of `Output`.
 */
export type LLMJSONResult<Output> =
    | {
          value: Output;
          complete: true;
          issues: readonly [];
      }
    | {
          value: DeepPartial<Output>;
          complete: boolean;
          issues: readonly StandardSchemaV1.Issue[];
      };
