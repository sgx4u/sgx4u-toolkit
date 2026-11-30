import type { DeepPartial } from "../types/deep-partial.type.js";
import type { StandardSchemaV1 } from "../types/standard-schema.type.js";
import type { JSONStreamSource } from "../utils/open-json-source.util.js";

/**
 * Options for `parseNDJSONStream`.
 */
export interface ParseNDJSONStreamOptions<Output> {
    /** A `ReadableStream` or async iterable of JSON Lines text or bytes. */
    source: JSONStreamSource;

    /**
     * Standard Schema checked for each complete line.
     *
     * A line that is still incomplete is not validated.
     *
     * @defaultValue omitted
     */
    schema?: StandardSchemaV1<unknown, Output>;

    /**
     * Deepest container nesting that is still parsed.
     *
     * @defaultValue 512
     */
    maximumDepth?: number;
}

/**
 * One JSON Lines record.
 *
 * `value` is `undefined` when the line is malformed. The stream continues.
 */
export interface NDJSONStreamItem<Output> {
    /** The line's value, a partial of the unfinished last line, or `undefined`. */
    value: Output | DeepPartial<Output> | undefined;

    /** True when the line held one whole JSON value. */
    complete: boolean;

    /** 1-based line number in the source. Blank lines are counted and skipped. */
    line: number;

    /** Schema issues, or one issue when the line is not JSON. */
    issues: readonly StandardSchemaV1.Issue[];
}
